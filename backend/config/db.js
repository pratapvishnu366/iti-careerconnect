const mongoose = require('mongoose');

let mongod = null;

const connectDB = async () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const mongoUri = process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : '';

  // 1. PRODUCTION ENVIRONMENT:
  // Strictly require MongoDB Atlas connection. Never fall back to in-memory database.
  if (isProduction) {
    if (!mongoUri) {
      console.error('========================================================================');
      console.error('[DATABASE CONFIGURATION ERROR] MONGODB_URI is required in production.');
      console.error('Please configure MONGODB_URI in your Render environment variables.');
      console.error('========================================================================');
      throw new Error('MONGODB_URI environment variable is required in production.');
    }

    try {
      console.log('Connecting to MongoDB Atlas in production mode...');
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 10000,
      });
      console.log(`MongoDB Atlas Connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.error('========================================================================');
      console.error(`[DATABASE CONNECTION ERROR] Failed to connect to MongoDB Atlas in production: ${err.message}`);
      console.error('');
      console.error('Actionable steps to resolve this:');
      console.error(' 1. IP ACCESS LIST (Most likely cause on Render):');
      console.error('    Render dynamically assigns IP addresses to web services.');
      console.error('    In MongoDB Atlas -> Security -> Network Access -> "Add IP Address"');
      console.error('    Select "Allow Access from Anywhere" (0.0.0.0/0), then click "Confirm".');
      console.error(' 2. DATABASE CREDENTIALS:');
      console.error('    Ensure your database username and password in MONGODB_URI are correct.');
      console.error('    If password contains special characters, ensure they are URL-encoded.');
      console.error(' 3. CLUSTER STATE:');
      console.error('    Verify that your MongoDB Atlas cluster is active and not paused.');
      console.error('========================================================================');
      throw err;
    }
  }

  // 2. LOCAL DEVELOPMENT / TESTING ENVIRONMENT:
  // If MONGODB_URI is provided, try connecting to it first.
  if (mongoUri) {
    try {
      console.log('Connecting to MongoDB via MONGODB_URI...');
      const conn = await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (err) {
      console.warn(`Could not connect to provided MONGODB_URI (${err.message}).`);
      console.warn('Falling back to local in-memory MongoDB for development/testing...');
    }
  }

  // Safe fallback for local development only
  try {
    console.log('Starting in-memory MongoDB server for local development...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    const conn = await mongoose.connect(uri);
    console.log(`In-memory MongoDB Connected: ${uri}`);
    return conn;
  } catch (error) {
    console.error('========================================================================');
    console.error(`[LOCAL DATABASE ERROR] Failed to initialize in-memory database: ${error.message}`);
    console.error('Please ensure "mongodb-memory-server" is installed or provide a valid MONGODB_URI in your .env file.');
    console.error('========================================================================');
    throw error;
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
      mongod = null;
    }
  } catch (err) {
    console.error('Error disconnecting database:', err);
  }
};

module.exports = { connectDB, disconnectDB };
