const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // For Mongoose 7+, no options needed - they are enabled by default
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📁 Database: ${conn.connection.name}`);
    
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    console.log('⚠️  Continuing without database connection...');
    return null;
  }
};

module.exports = connectDB;