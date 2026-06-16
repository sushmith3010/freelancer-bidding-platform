const router = require('express').Router();
const Dispute = require('../models/Dispute');
const Project = require('../models/Project');
const User = require('../models/User');
const Milestone = require('../models/Milestone');
const { protect, adminOnly } = require('../middleware/auth');

// Raise a dispute (client or freelancer)
router.post('/dispute', protect, async (req, res) => {
  try {
    const { project, reason } = req.body;
    const dispute = await Dispute.create({ project, raisedBy: req.user._id, reason });
    await Project.findByIdAndUpdate(project, { status: 'disputed' });
    res.status(201).json(dispute);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get all disputes (admin)
router.get('/disputes', protect, adminOnly, async (req, res) => {
  const disputes = await Dispute.find()
    .populate('project', 'title')
    .populate('raisedBy', 'name email')
    .populate('resolvedBy', 'name');
  res.json(disputes);
});

// Resolve dispute (admin)
router.patch('/dispute/:id/resolve', protect, adminOnly, async (req, res) => {
  try {
    const { resolution, milestoneAction } = req.body; // milestoneAction: 'release' | 'refund'
    const dispute = await Dispute.findByIdAndUpdate(req.params.id,
      { status: 'resolved', resolution, resolvedBy: req.user._id },
      { new: true }
    );

    if (milestoneAction === 'release') {
      await Milestone.updateMany({ project: dispute.project }, { status: 'approved' });
      await Project.findByIdAndUpdate(dispute.project, { status: 'completed' });
    } else if (milestoneAction === 'refund') {
      await Milestone.updateMany({ project: dispute.project }, { status: 'pending' });
      await Project.findByIdAndUpdate(dispute.project, { status: 'open' });
    }

    res.json(dispute);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get platform stats (admin)
router.get('/stats', protect, adminOnly, async (req, res) => {
  const [users, projects, disputes] = await Promise.all([
    User.countDocuments(),
    Project.countDocuments(),
    Dispute.countDocuments({ status: 'open' })
  ]);
  res.json({ users, projects, openDisputes: disputes });
});

// Set platform fee per user (admin)
router.patch('/fee/:userId', protect, adminOnly, async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.userId,
    { platformFee: req.body.fee }, { new: true }).select('-password');
  res.json(user);
});

// Get all users (admin)
router.get('/users', protect, adminOnly, async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

module.exports = router;
