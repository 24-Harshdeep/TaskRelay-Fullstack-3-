import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js'; // Adjust path if your db connection file is elsewhere
import User from './models/User.js';   // Adjust path to your User model

// Load environment variables
dotenv.config();

const runTest = async () => {
  console.log('Attempting to connect to the database...');
  try {
    await connectDB();
    console.log('✅ Database connected successfully.');

    console.log('\nAttempting to find a user in the database...');
    // We use findOne() to find any single user. It's a simple test.
    const anyUser = await User.findOne();

    if (anyUser) {
      console.log('✅ Success! Found a user:', anyUser.email);
    } else {
      console.log('🟡 Could not find any users, but the query was successful.');
    }

  } catch (error) {
    console.error('❌ Test failed with an error:', error);
  } finally {
    // Disconnect from the database to end the script
    await mongoose.connection.close();
    console.log('\nDatabase connection closed.');
    process.exit(0);
  }
};
