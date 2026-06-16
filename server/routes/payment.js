const router = require('express').Router();
const { protect } = require('../middleware/auth');

router.get('/key', protect, (req, res) => {
  res.json({ key: process.env.RAZORPAY_KEY_ID });
});

module.exports = router;
