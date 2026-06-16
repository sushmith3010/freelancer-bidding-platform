const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const sendEmail = require('../utils/email');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};

// Post a project (client only)
router.post('/',
  protect,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('budget').isNumeric().withMessage('Budget must be a number'),
    body('deadline').isISO8601().withMessage('Valid deadline date required'),
    body('skills').isArray({ min: 1 }).withMessage('At least one skill required')
  ],
  validate,
  async (req, res) => {
    try {
      const { title, description, skills, budget, deadline } = req.body;
      const project = await Project.create({ client: req.user._id, title, description, skills, budget, deadline });

      // Skill-match: find freelancers with matching skills
      const matched = await User.find({ role: 'freelancer', skills: { $in: skills } }).select('name email');

      // Send real email notifications to each matched freelancer
      await Promise.all(matched.map(f =>
        sendEmail({
          to: f.email,
          subject: `New Project Match: ${title}`,
          html: `<h3>Hi ${f.name},</h3>
                 <p>A new project matching your skills has been posted on FreelanceHub.</p>
                 <h4>${title}</h4>
                 <p>${description}</p>
                 <p><b>Budget:</b> ₹${budget}</p>
                 <p><b>Required Skills:</b> ${skills.join(', ')}</p>
                 <a href="${process.env.CLIENT_URL}/project/${project._id}" 
                    style="background:#e94560;color:#fff;padding:10px 20px;border-radius:4px;text-decoration:none;">
                   View Project & Bid
                 </a>`
        })
      ));

      res.status(201).json({ project, notifiedFreelancers: matched.length });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// Get all open projects (with optional skill filter)
router.get('/', protect, async (req, res) => {
  const filter = { status: 'open' };
  if (req.query.skills) filter.skills = { $in: req.query.skills.split(',') };
  const projects = await Project.find(filter).populate('client', 'name avatar rating').sort('-createdAt');
  res.json(projects);
});

// Get my projects (client) — must be before /:id
router.get('/my/posted', protect, async (req, res) => {
  const projects = await Project.find({ client: req.user._id }).sort('-createdAt');
  res.json(projects);
});

// Get single project
router.get('/:id', protect, async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('client', 'name avatar rating')
    .populate('assignedFreelancer', 'name avatar rating');
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json(project);
});

module.exports = router;
