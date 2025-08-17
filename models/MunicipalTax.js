// models/MunicipalTax.js (updated to add status and year)
const mongoose = require('mongoose');

const municipalTaxSchema = new mongoose.Schema({
  town: { type: String, required: true },
  taxAmount: { type: Number, required: true },
  status: { type: String, default: 'Pending' },
  year: { type: Number, default: () => new Date().getFullYear() }
}, { timestamps: true });

module.exports = mongoose.model('MunicipalTax', municipalTaxSchema);