import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskrelay';
    // Remove deprecated options - they're no longer needed in MongoDB driver v4+
    const opts = {};

    // If using a cloud connection string (mongodb+srv), let mongoose pick TLS options
    const conn = await mongoose.connect(uri, opts);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.error('MongoDB connection failed; continuing without DB. Some features will be disabled.');
    // Do not exit the process in development; let the server run so UI and dev flows (like demo tasks) still work.
  }
};

export default connectDB;