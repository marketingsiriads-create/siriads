// models/Hoarding.js (new)
const mongoose = require('mongoose');

const hoardingSchema = new mongoose.Schema({
  location: { type: String, required: true },
  size: { type: String, required: true },
  price: { type: Number, required: true },
  status: { type: String, default: 'available' },
  image: { type: String } // optional
}, { timestamps: true });

module.exports = mongoose.model('Hoarding', hoardingSchema);