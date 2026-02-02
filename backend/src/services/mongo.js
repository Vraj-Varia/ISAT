const mongoose = require('mongoose');
const logger = require('../utils/logger');

let mongoConnectionState = 'disconnected';

const getMongoStatus = () => ({
  state: mongoConnectionState,
  readyState: mongoose.connection.readyState,
  host: mongoose.connection.host,
  name: mongoose.connection.name
});

const connectMongo = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    logger.warn('MONGODB_URI not set; skipping MongoDB connection');
    mongoConnectionState = 'skipped';
    return;
  }

  mongoose.connection.on('connected', () => {
    mongoConnectionState = 'connected';
    logger.info(`✅ MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  });

  mongoose.connection.on('error', (err) => {
    mongoConnectionState = 'error';
    logger.error('MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    mongoConnectionState = 'disconnected';
    logger.warn('MongoDB disconnected');
  });

  try {
    mongoConnectionState = 'connecting';
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000
    });
  } catch (error) {
    mongoConnectionState = 'error';
    logger.error('Failed to connect to MongoDB:', error);
  }
};

module.exports = {
  connectMongo,
  getMongoStatus
};


