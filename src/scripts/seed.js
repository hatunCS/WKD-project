import { connectDatabase } from '../config/database.js';
import User from '../models/schemas/user.js';
import mongoose from 'mongoose';

async function migrateUsers() {
  try {
    await connectDatabase();
    console.log('Connected to database for migration.');

    const result = await User.updateMany({}, { $set: { sysAdmin: false, isBanned: false } });
    console.log(`Migration successful. Matched ${result.matchedCount} documents and modified ${result.modifiedCount} documents.`);
    console.log('All users have been updated with "sysAdmin: false" and "isBanned: false".');
    console.log('To make a user a sysAdmin, please update their entry in the database manually.');

  } catch (error) {
    console.error('Error during user migration:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Disconnected from database.');
  }
}

migrateUsers();
