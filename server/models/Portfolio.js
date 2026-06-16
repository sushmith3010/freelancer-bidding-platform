const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  imageUrl: { type: String, default: '' },
  link: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Portfolio', portfolioSchema);
