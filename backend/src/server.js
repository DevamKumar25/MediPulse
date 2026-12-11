const http = require('http');
require('dotenv').config();

const app = require('./app');
const { connectDB } = require('./config/db');
const { initSocket } = require('./sockets/socket');

const server = http.createServer(app);

initSocket(server);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (process.env.NODE_ENV === 'production' && (!process.env.JWT_PRIVATE_KEY || !process.env.JWT_PUBLIC_KEY)) {
    console.error('JWT_PRIVATE_KEY and JWT_PUBLIC_KEY are required in production');
    process.exit(1);
  }

  try {
    await connectDB();

    // Auto-seed demo data if database is empty (e.g. fresh MongoDB or embedded offline instance)
    const User = require('./models/User');
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Startup] Database is empty. Auto-seeding initial demo data...');
      const { seedData } = require('./seed/seed');
      await seedData(false);
    }

    server.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`🚀 Nirog Care Server running on port ${PORT}`);
      console.log(`📡 Socket.io connected and ready for events`);
      console.log(`🔗 API endpoint: http://localhost:${PORT}/api`);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = { app, server };
