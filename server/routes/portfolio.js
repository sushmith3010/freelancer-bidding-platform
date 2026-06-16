const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Portfolio = require('../models/Portfolio');
const Review = require('../models/Review');
const User = require('../models/User');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};

// Add portfolio item
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { title, description, link } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const item = await Portfolio.create({
      freelancer: req.user._id, title, description, link,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : ''
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get portfolio by freelancer
router.get('/:freelancerId', async (req, res) => {
  const items = await Portfolio.find({ freelancer: req.params.freelancerId });
  res.json(items);
});

// Submit review — only allowed after project is completed
router.post('/review',
  protect,
  [
    body('project').notEmpty().withMessage('Project ID required'),
    body('reviewee').notEmpty().withMessage('Reviewee ID required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  validate,
  async (req, res) => {
    try {
      const { project, reviewee, rating, comment } = req.body;

      // Gate: project must be completed
      const proj = await Project.findById(project);
      if (!proj) return res.status(404).json({ message: 'Project not found' });
      if (proj.status !== 'completed')
        return res.status(400).json({ message: 'Reviews can only be submitted after project is completed' });

      // Gate: reviewer must be client or assigned freelancer on this project
      const isClient = String(proj.client) === String(req.user._id);
      const isFreelancer = String(proj.assignedFreelancer) === String(req.user._id);
      if (!isClient && !isFreelancer)
        return res.status(403).json({ message: 'You are not part of this project' });

      // Prevent duplicate review
      const existing = await Review.findOne({ project, reviewer: req.user._id });
      if (existing) return res.status(400).json({ message: 'You have already reviewed this project' });

      const review = await Review.create({ project, reviewer: req.user._id, reviewee, rating, comment });

      // Update user average rating
      const reviews = await Review.find({ reviewee });
      const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
      await User.findByIdAndUpdate(reviewee, { rating: parseFloat(avg.toFixed(1)), ratingCount: reviews.length });

      res.status(201).json(review);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Get reviews for a freelancer
router.get('/reviews/:freelancerId', async (req, res) => {
  const reviews = await Review.find({ reviewee: req.params.freelancerId })
    .populate('reviewer', 'name avatar')
    .populate('project', 'title');
  res.json(reviews);
});

module.exports = router;
