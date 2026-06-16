const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'funded', 'submitted', 'approved', 'disputed'], default: 'pending' },
  razorpayOrderId: { type: String, default: null },
  razorpayPaymentId: { type: String, default: null },
  dueDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Milestone', milestoneSchema);
