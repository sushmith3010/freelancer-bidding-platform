const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  room: { type: String, required: true }, // projectId used as room
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, default: '' },
  fileUrl: { type: String, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
