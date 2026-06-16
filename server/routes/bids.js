const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Bid = require('../models/Bid');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');
const sendEmail = require('../utils/email');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};

// Submit a bid
router.post('/',
  protect,
  [
    body('project').notEmpty().withMessage('Project ID required'),
    body('price').isNumeric({ min: 1 }).withMessage('Price must be a positive number'),
    body('timeline').isInt({ min: 1 }).withMessage('Timeline must be at least 1 day'),
    body('proposal').isLength({ min: 20 }).withMessage('Proposal must be at least 20 characters')
  ],
  validate,
  async (req, res) => {
    try {
      const { project, price, timeline, proposal } = req.body;
      const existing = await Bid.findOne({ project, freelancer: req.user._id });
      if (existing) return res.status(400).json({ message: 'Already bid on this project' });

      const proj = await Project.findById(project);
      if (!proj || proj.status !== 'open')
        return res.status(400).json({ message: 'Project is not open for bidding' });

      const bid = await Bid.create({ project, freelancer: req.user._id, price, timeline, proposal });
      res.status(201).json(bid);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Get bids for a project (client)
router.get('/project/:projectId', protect, async (req, res) => {
  const bids = await Bid.find({ project: req.params.projectId })
    .populate('freelancer', 'name avatar rating skills ratingCount');
  res.json(bids);
});

// Get my bids (freelancer)
router.get('/my', protect, async (req, res) => {
  const bids = await Bid.find({ freelancer: req.user._id }).populate('project', 'title status budget');
  res.json(bids);
});

// Accept a bid (client)
router.patch('/:id/accept', protect, async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('project').populate('freelancer', 'name email');
    if (!bid) return res.status(404).json({ message: 'Bid not found' });
    if (String(bid.project.client) !== String(req.user._id))
      return res.status(403).json({ message: 'Not your project' });

    bid.status = 'accepted';
    await bid.save();

    await Bid.updateMany({ project: bid.project._id, _id: { $ne: bid._id } }, { status: 'rejected' });
    await Project.findByIdAndUpdate(bid.project._id, { status: 'in_progress', assignedFreelancer: bid.freelancer._id });

    // Email the winning freelancer
    await sendEmail({
      to: bid.freelancer.email,
      subject: `Your bid was accepted: ${bid.project.title}`,
      html: `<h3>Hi ${bid.freelancer.name},</h3>
             <p>Your bid for <b>${bid.project.title}</b> has been accepted!</p>
             <p>Budget: ₹${bid.price} | Timeline: ${bid.timeline} days</p>
             <a href="${process.env.CLIENT_URL}/project/${bid.project._id}"
                style="background:#e94560;color:#fff;padding:10px 20px;border-radius:4px;text-decoration:none;">
               View Project
             </a>`
    });

    res.json({ message: 'Bid accepted', bid });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
