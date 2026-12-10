const mongoose = require('mongoose');

const connectDB = async function () {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.log('Database connection failed: ' + err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
