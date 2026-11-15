const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nirogcare';
  
  try {
    console.log(`[Database] Attempting connection to MongoDB: ${uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Database] Connected successfully to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.warn(`[Database] Direct connection to ${uri} failed: ${err.message}`);
    
    // If running in development and connecting to local, try starting MongoMemoryServer as transparent fallback
    if (uri.includes('127.0.0.1') || uri.includes('localhost')) {
      try {
        console.log('[Database] Starting local embedded MongoDB instance for seamless offline operation...');
        const { MongoMemoryServer } = require('mongodb-memory-server');
        mongodInstance = await MongoMemoryServer.create({
          instance: {
            dbName: 'nirogcare'
          }
        });
        const memoryUri = mongodInstance.getUri();
        console.log(`[Database] Embedded MongoDB running at: ${memoryUri}`);
        await mongoose.connect(memoryUri);
        console.log(`[Database] Connected successfully to embedded MongoDB instance!`);
        return;
      } catch (memErr) {
        console.error('[Database] Embedded MongoDB startup failed:', memErr.message);
      }
    }
    
    console.error('[Database] Critical: Unable to connect to MongoDB. Please ensure local MongoDB service is running or provide a valid MONGO_URI in .env');
    throw err;
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongodInstance) {
    await mongodInstance.stop();
  }
};

module.exports = { connectDB, disconnectDB };
