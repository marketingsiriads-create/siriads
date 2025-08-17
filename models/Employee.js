// models/Employee.js (new)
const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String } // optional
});

module.exports = mongoose.model('Employee', employeeSchema);