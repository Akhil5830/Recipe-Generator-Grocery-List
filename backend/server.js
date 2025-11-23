
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const recipesRouter = require('./routes/recipes.js');
const savedRouter = require('./routes/saved.js');
const groceryRouter = require('./routes/grocery.js');

const app = express();

// For local development allow all origins to avoid CORS issues while debugging.
// In production set a strict origin list or FRONTEND_URLS env var.
app.use((req, res, next) => {
  console.log('[REQ]', req.method, req.path, 'Origin=', req.headers.origin || '<none>');
  next();
});

app.use(cors()); // Allow all origins in dev
console.log('CORS configured: allow all (development)');


app.use(express.json());



const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/recipe_generator';

// Avoid deprecated option warnings and don't pass deprecated flags
// Start connecting to MongoDB but don't block server startup if the DB is unreachable
mongoose.set('strictQuery', false);
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    // Log the error; do not exit the process — keep server available for routes that don't need DB
    console.error('MongoDB connection error:', err && err.message ? err.message : err);
  });

// Global error handlers for stability and better logging
process.on('unhandledRejection', (reason, p) => {
  console.error('Unhandled Rejection at Promise', p, 'reason:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception', err);
});


app.get('/', (req, res) => res.json({ ok: true, msg: 'Recipe Generator API' }));

app.use('/api/recipes', recipesRouter);
app.use('/api/saved', savedRouter);
app.use('/api/grocery', groceryRouter);


app.use((err, req, res, next) => {
  console.error(err);
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ error: err.message });
  }
  res.status(500).json({ error: 'Server error' });
});


app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
