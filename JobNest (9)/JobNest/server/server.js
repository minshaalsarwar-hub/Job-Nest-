const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit  = require('express-rate-limit');
const path       = require('path');
require('dotenv').config();

const connectDB           = require('./config/db');
const { testMailConnection } = require('./utils/mailer');

connectDB();

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

// Rate limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 30,
  message: { error: 'Too many requests. Please try again in 15 minutes.' }
});
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 300,
  skip: (req) => req.path.startsWith('/auth')
});

app.use('/api',        apiLimiter);
app.use('/api/auth',   authLimiter);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',         require('./routes/auth'));
app.use('/api/jobs',         require('./routes/jobs'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/admin',        require('./routes/admin'));
app.use('/api/users',        require('./routes/users'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', app: 'JobNest API', version: '1.0.0', time: new Date() });
});

app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`\n✅ JobNest Server → http://localhost:${PORT}`);
  console.log(`📦 Environment  : ${process.env.NODE_ENV}`);
  console.log(`🗄️  MongoDB      : ${process.env.MONGO_URI}`);

  // Test email on startup
  await testMailConnection();
  console.log('');
});
