// Builds the Express application: security headers, JSON parsing, routes, error handling.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const rateRoutes = require('./routes/rateRoutes');
const pricingRoutes = require('./routes/pricingRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());                                        // safe HTTP headers (OWASP)
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));                  // read JSON body

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rates', rateRoutes);
app.use('/api/pricing', pricingRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

module.exports = app;
