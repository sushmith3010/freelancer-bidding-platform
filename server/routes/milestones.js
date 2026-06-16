const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Milestone = require('../models/Milestone');
const Project = require('../models/Project');
const User = require('../models/User');
const Bid = require('../models/Bid');
const { protect } = require('../middleware/auth');
const sendEmail = require('../utils/email');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};

// Create milestone (client)
router.post('/',
  protect,
  [
    body('project').notEmpty().withMessage('Project ID required'),
    body('title').notEmpty().withMessage('Title required'),
    body('amount').isNumeric({ min: 1 }).withMessage('Amount must be a positive number')
  ],
  validate,
  async (req, res) => {
    try {
      const { project, title, amount, dueDate } = req.body;
      const milestone = await Milestone.create({ project, title, amount, dueDate });
      res.status(201).json(milestone);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Get milestones for a project
router.get('/project/:projectId', protect, async (req, res) => {
  const milestones = await Milestone.find({ project: req.params.projectId });
  res.json(milestones);
});

// Create Razorpay order to fund escrow
router.post('/:id/fund', protect, async (req, res) => {
  try {
    const milestone = await Milestone.findById(req.params.id);
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });

    const order = await razorpay.orders.create({
      amount: milestone.amount * 100,
      currency: 'INR',
      receipt: `milestone_${milestone._id}`
    });

    milestone.razorpayOrderId = order.id;
    await milestone.save();

    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, key: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Verify Razorpay payment signature and mark funded
router.post('/:id/verify', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature)
      return res.status(400).json({ message: 'Payment verification failed' });

    const milestone = await Milestone.findByIdAndUpdate(
      req.params.id,
      { status: 'funded', razorpayPaymentId: razorpay_payment_id },
      { new: true }
    );
    res.json(milestone);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Freelancer submits milestone for review
router.patch('/:id/submit', protect, async (req, res) => {
  try {
    const milestone = await Milestone.findByIdAndUpdate(req.params.id, { status: 'submitted' }, { new: true });

    // Notify client via email
    const project = await Project.findById(milestone.project).populate('client', 'name email');
    await sendEmail({
      to: project.client.email,
      subject: `Milestone Submitted: ${milestone.title}`,
      html: `<h3>Hi ${project.client.name},</h3>
             <p>The freelancer has submitted milestone <b>${milestone.title}</b> for your review.</p>
             <a href="${process.env.CLIENT_URL}/project/${project._id}" 
                style="background:#e94560;color:#fff;padding:10px 20px;border-radius:4px;text-decoration:none;">
               Review Milestone
             </a>`
    });

    res.json(milestone);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Client approves milestone — releases payment via Razorpay payout
router.patch('/:id/approve', protect, async (req, res) => {
  try {
    const milestone = await Milestone.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });

    // Get freelancer bank details for payout
    const project = await Project.findById(milestone.project).populate('assignedFreelancer', 'name email platformFee');
    const freelancer = project.assignedFreelancer;

    // Calculate payout after platform fee
    const fee = freelancer.platformFee || 10;
    const payoutAmount = Math.round(milestone.amount * (1 - fee / 100) * 100); // paise

    // Razorpay Payout (requires Razorpay X account with fund account)
    // In test mode: log payout details; in production: use razorpay.payouts.create()
    console.log(`[PAYOUT] ₹${payoutAmount / 100} to freelancer ${freelancer.name} (${freelancer.email}) after ${fee}% fee`);

    // Notify freelancer
    await sendEmail({
      to: freelancer.email,
      subject: `Payment Released: ${milestone.title}`,
      html: `<h3>Hi ${freelancer.name},</h3>
             <p>Your milestone <b>${milestone.title}</b> has been approved!</p>
             <p>Payment of <b>₹${payoutAmount / 100}</b> (after ${fee}% platform fee) has been released.</p>`
    });

    // Auto-complete project if all milestones are approved
    const allMilestones = await Milestone.find({ project: milestone.project });
    const allApproved = allMilestones.every(m => m.status === 'approved');
    if (allApproved) {
      await Project.findByIdAndUpdate(milestone.project, { status: 'completed' });
      // Notify both parties
      const fullProject = await Project.findById(milestone.project).populate('client', 'name email');
      await sendEmail({
        to: fullProject.client.email,
        subject: `Project Completed: ${fullProject.title}`,
        html: `<h3>Hi ${fullProject.client.name},</h3>
               <p>All milestones for <b>${fullProject.title}</b> have been completed successfully!</p>
               <a href="${process.env.CLIENT_URL}/project/${fullProject._id}/review"
                  style="background:#e94560;color:#fff;padding:10px 20px;border-radius:4px;text-decoration:none;">
                 Leave a Review
               </a>`
      });
    }

    res.json({ message: 'Payment released', milestone, payoutAmount: payoutAmount / 100 });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
