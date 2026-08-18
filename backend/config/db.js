// db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error('❌ MongoDB connection failed: MONGO_URI is not set.');
    console.error('   Check backend/.env — it must define MONGO_URI (see backend/.env.example).');
    throw new Error('MONGO_URI is not set');
  }
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('   Check MONGO_URI in backend/.env — it should look like:');
    console.error('   mongodb+srv://<user>:<password>@<cluster-host>/<dbName>');
    throw err;
  }
};

module.exports = connectDB;
