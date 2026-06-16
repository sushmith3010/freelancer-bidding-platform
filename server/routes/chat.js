const router = require('express').Router();
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Get chat history for a room (projectId)
router.get('/:room', protect, async (req, res) => {
  const messages = await Message.find({ room: req.params.room })
    .populate('sender', 'name avatar')
    .sort('createdAt');
  res.json(messages);
});

// Upload file in chat
router.post('/upload', protect, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ fileUrl: `/uploads/${req.file.filename}` });
});

module.exports = router;
