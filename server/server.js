require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const path = require('path');

const requiredEnvVars = ['JWT_SECRET', 'db_user', 'db_password'];
if (!process.env.DATABASE_URL) {
  requiredEnvVars.forEach((key) => {
    if (!process.env[key]) {
      console.error(`❌ Missing required environment variable: ${key}`);
      process.exit(1);
    }
  });
}

const { sequelize, testDbConnection } = require('./config/database');
const User = require('./models/User');
const Vehicle = require('./models/vehicle');
const UserSearchHistory = require('./models/UserSearchHistory');
const CreditTransaction = require('./models/CreditTransaction');

const authRoutes = require('./routes/Auth/authRoutes');
const apiRoutes = require('./routes/api/external');
const historyRoutes = require('./routes/history/historyRoutes');
const creditsRoutes = require('./routes/credits/creditsRoutes');
const nhtsaRoutes = require('./routes/nhtsa/nhtsaRoutes');

User.hasMany(UserSearchHistory, { foreignKey: 'userId', as: 'searchHistory' });
UserSearchHistory.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Vehicle.hasMany(UserSearchHistory, { foreignKey: 'vehicleId', as: 'searches' });
UserSearchHistory.belongsTo(Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });

User.hasMany(CreditTransaction, { foreignKey: 'userId', as: 'transactions' });
CreditTransaction.belongsTo(User, { foreignKey: 'userId', as: 'user' });

const PORT = process.env.PORT || 3000;
const app = express();

app.set('trust proxy', 1);

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://accounts.google.com", "https://carimagesapi.com"],
      frameSrc: ["'self'", "https://accounts.google.com"],
      connectSrc: ["'self'", "https://accounts.google.com", "https://carimagesapi.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://accounts.google.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

const normalizeOrigin = (o) => o.trim().replace(/\/+$/, '').toLowerCase();
const allowedOrigins = [
  ...(process.env.CLIENT_URL || 'http://localhost:5173').split(','),
  process.env.RENDER_EXTERNAL_URL || '',
]
  .filter(Boolean)
  .map(normalizeOrigin);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
      callback(null, true);
    } else {
      console.warn(`🚫 [CORS] Blocked origin: ${origin}`);
      callback(null, false);
    }
  },
  credentials: true,
}));

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.get('/h', (req, res) => {
  res.send('Hello World!');
});

app.use('/api/auth', authRoutes);
app.use('/api/search', apiRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/credits', creditsRoutes);
app.use('/api/nhtsa', nhtsaRoutes);

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  const dockerDist = path.join(__dirname, 'public', 'client');
  const distPath = require('fs').existsSync(clientDist) ? clientDist : dockerDist;
  app.use(express.static(distPath));
  app.get('{*path}', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.url} not found.` });
  });
}

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error.' });
});

async function startServer() {
  try {
    await testDbConnection();
    await sequelize.sync();
    console.log('✅ [Database Status]: All models and associations synchronized successfully.');

    app.listen(PORT, () => {
      console.log(`🚀 [Server Running]: Server is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ [Database Error]:', error.message);
    process.exit(1);
  }
}

startServer();
