// app.js (updated)
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const methodOverride = require('method-override');

// Models
const Service = require('./models/Service');
const BuildingOwner = require('./models/BuildingOwner');
const MunicipalTax = require('./models/MunicipalTax');
const Expenditure = require('./models/Expenditure');
const Transport = require('./models/Transport');
const Hoarding = require('./models/Hoarding');
const Employee = require('./models/Employee');

const app = express();
const port = process.env.PORT || 3000;

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

// Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'public/uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Ensure uploads folder exists
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// MongoDB Connect
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// 🌱 Seed default services if empty
async function seedServices() {
  const count = await Service.countDocuments();
  if (count === 0) {
    const defaultServices = [
      { name: 'Building Top Hoardings', image: '/images/1. Building top Hoardings.jpg' },
      { name: 'Pole Boards', image: '/images/2.pole boards.jpg' },
      { name: '20x10 Size Hoardings', image: '/images/3. 20x10 size hoardings.jpg' },
      { name: '4x8 Size Mini Hoardings (Both Sides)', image: '/images/4. 4x8 size mini hoardings (both sides display).jpeg' },
      { name: 'Flex and Vinyl Printing Unit', image: '/images/6. flex and vinyl  printing unit.jpg' },
      { name: 'Glow Sign Board', image: '/images/7. glow sign board.jpg' }
    ];
    await Service.insertMany(defaultServices);
    console.log('🌱 Default services seeded');
  }
}
seedServices();

// ================= Routes =================

// Home
app.get('/', (req, res) => res.render('index'));

// Services
app.get('/services', async (req, res) => {
  const services = await Service.find();
  res.render('services', { services });
});

// Admin Login
app.get('/admin/login', (req, res) => res.render('admin-login'));

app.post('/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === process.env.ADMIN_PASSWORD) {
    return res.redirect('/admin/dashboard');
  }
  res.send('❌ Invalid password');
});

// Admin Dashboard
app.get('/admin/dashboard', (req, res) => {
  res.render('admin-dashboard');
});

// Contact
app.get('/contact', (req, res) => res.render('contact'));

// Employees (new for managing persons with pics)
app.get('/employees', async (req, res) => {
  const employees = await Employee.find();
  res.render('employees', { employees });
});

app.post('/employees', upload.single('image'), async (req, res) => {
  const data = { name: req.body.name };
  if (req.file) data.image = '/uploads/' + req.file.filename;
  await Employee.create(data);
  res.redirect('/employees');
});

app.put('/employees/:id', upload.single('image'), async (req, res) => {
  const data = { name: req.body.name };
  if (req.file) data.image = '/uploads/' + req.file.filename;
  await Employee.findByIdAndUpdate(req.params.id, data);
  res.redirect('/employees');
});

app.delete('/employees/:id', async (req, res) => {
  await Employee.findByIdAndDelete(req.params.id);
  res.redirect('/employees');
});

// Hoardings (fixed and replaced voting)
app.get('/hoardings', async (req, res) => {
  const hoardings = await Hoarding.find();
  res.render('hoardings', { hoardings });
});

app.post('/hoardings', upload.single('image'), async (req, res) => {
  const data = req.body;
  if (req.file) data.image = '/uploads/' + req.file.filename;
  await Hoarding.create(data);
  res.redirect('/hoardings');
});

app.put('/hoardings/:id', upload.single('image'), async (req, res) => {
  const data = req.body;
  if (req.file) data.image = '/uploads/' + req.file.filename;
  await Hoarding.findByIdAndUpdate(req.params.id, data);
  res.redirect('/hoardings');
});

app.delete('/hoardings/:id', async (req, res) => {
  await Hoarding.findByIdAndDelete(req.params.id);
  res.redirect('/hoardings');
});

// Building Owners
app.get('/building-owners', async (req, res) => {
  const owners = await BuildingOwner.find();
  let total = 0;
  owners.forEach(o => total += o.totalAmount);
  res.render('building-owners', { owners, total });
});

app.post('/building-owners', upload.single('image'), async (req, res) => {
  const data = req.body;
  if (req.file) data.image = '/uploads/' + req.file.filename;
  await BuildingOwner.create(data);
  res.redirect('/building-owners');
});

app.put('/building-owners/:id', upload.single('image'), async (req, res) => {
  const data = req.body;
  if (req.file) data.image = '/uploads/' + req.file.filename;
  await BuildingOwner.findByIdAndUpdate(req.params.id, data);
  res.redirect('/building-owners');
});

app.delete('/building-owners/:id', async (req, res) => {
  await BuildingOwner.findByIdAndDelete(req.params.id);
  res.redirect('/building-owners');
});

// Municipal Tax (updated to yearly, remove target)
app.get('/municipal-tax', async (req, res) => {
  const taxes = await MunicipalTax.find();
  let totalPaid = 0;
  taxes.forEach(t => { if (t.status === 'Paid') totalPaid += t.taxAmount; });
  res.render('municipal-tax', { taxes, totalPaid });
});

app.post('/municipal-tax', async (req, res) => {
  await MunicipalTax.create(req.body);
  res.redirect('/municipal-tax');
});

app.put('/municipal-tax/:id', async (req, res) => {
  await MunicipalTax.findByIdAndUpdate(req.params.id, req.body);
  res.redirect('/municipal-tax');
});

app.delete('/municipal-tax/:id', async (req, res) => {
  await MunicipalTax.findByIdAndDelete(req.params.id);
  res.redirect('/municipal-tax');
});

// Expenditure
app.get('/expenditure', async (req, res) => {
  const expenses = await Expenditure.find().populate('person');
  const employees = await Employee.find();
  res.render('expenditure', { expenses, employees });
});

app.post('/expenditure', async (req, res) => {
  await Expenditure.create(req.body);
  res.redirect('/expenditure');
});

app.put('/expenditure/:id', async (req, res) => {
  await Expenditure.findByIdAndUpdate(req.params.id, req.body);
  res.redirect('/expenditure');
});

app.delete('/expenditure/:id', async (req, res) => {
  await Expenditure.findByIdAndDelete(req.params.id);
  res.redirect('/expenditure');
});

// Transport
app.get('/transport', async (req, res) => {
  const transports = await Transport.find().populate('person');
  const employees = await Employee.find();
  
  // Aggregate monthly data for graph
  const monthlyData = await Transport.aggregate([
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
        totalAmount: { $sum: "$amount" }
      }
    },
    { $sort: { _id: 1 } }
  ]);
  
  res.render('transport', { transports, employees, monthlyData });
});

app.post('/transport', async (req, res) => {
  await Transport.create(req.body);
  res.redirect('/transport');
});

app.put('/transport/:id', async (req, res) => {
  await Transport.findByIdAndUpdate(req.params.id, req.body);
  res.redirect('/transport');
});

app.delete('/transport/:id', async (req, res) => {
  await Transport.findByIdAndDelete(req.params.id);
  res.redirect('/transport');
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});