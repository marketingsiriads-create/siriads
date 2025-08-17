const mongoose = require('mongoose');

const buildingOwnerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  buildingName: { type: String, required: true },
  contact: { type: String, required: true },
  email: { type: String },
  totalAmount: { type: Number, default: 0 },
  image: { type: String },
  address: { type: String },
  agreementDate: { type: Date },
  hoardings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hoarding' }]
}, { timestamps: true });

module.exports = mongoose.model('BuildingOwner', buildingOwnerSchema);