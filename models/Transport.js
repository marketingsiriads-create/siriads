// models/Transport.js (new, since not provided)
const mongoose = require('mongoose');

const transportSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  person: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  amount: { type: Number, required: true },
  purpose: { type: String },
  vehicle: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Transport', transportSchema);