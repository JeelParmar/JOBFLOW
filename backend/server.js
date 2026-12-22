const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

// Middleware
const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://jobflow-g5q4.vercel.app',
    'https://jobflow-murex-xi.vercel.app',
  ],
  credentials: true,
}));
app.use(express.json());
app.use('/api/auth', require('./routes/authroutes'));
app.use('/api/applications', require('./routes/applicationroutes'));

// Basic health check route
app.get('/', (req, res) => {
  res.json({ message: 'JobFlow API is running...' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));