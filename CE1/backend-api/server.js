require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { startRenewalReminderScheduler } = require('./services/renewalReminderService');

const app = express();
app.use(express.json({ limit: '1mb' }));
const allowedOrigin = process.env.FRONTEND_ORIGIN;
app.use(cors(allowedOrigin ? { origin: allowedOrigin } : {}));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Cove API' }));
app.use('/api/auth', authRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
  if (error.code === 11000) return res.status(409).json({ message: 'A record with that unique value already exists.' });
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid ID or field value.' });
  return res.status(500).json({ message: 'Server error. Check the backend terminal for details.' });
});

// Serve the existing static frontend so API requests can use the same origin.
app.use(express.static(path.join(__dirname, '..', 'frontend')));

const port = Number(process.env.PORT) || 5000;
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET is required and should be at least 32 characters. Add a strong random value to backend/.env.');
  process.exit(1);
}
connectDB().then(() => {
  app.listen(port, () => {
    console.log(`Cove is running at http://localhost:${port}/Pages/index.html`);
    startRenewalReminderScheduler();
  });
}).catch(error => {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
});
