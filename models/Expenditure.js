// models/Expenditure.js (updated to reference Employee)
const mongoose = require('mongoose');

const expenditureSchema = new mongoose.Schema({
  person: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  amount: { type: Number, required: true },
  description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Expenditure', expenditureSchema);