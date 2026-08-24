// CodingJem AgriMarket Intelligence Platform
// MongoDB Connection Configuration

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 8.x uses the new connection string parser by default
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host} — DB: ${conn.connection.name}`);
  } catch (err) {
    console.error(`❌ MongoDB Connection Error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
