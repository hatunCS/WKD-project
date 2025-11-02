import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from "path";
 
dotenv.config({ path: path.resolve(process.cwd(), "../.env") });
 

// MongoDB connection options
// mongodb+srv:// URIs handle TLS automatically
const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10
};

// Connection status tracking
let isConnected = false;

export const connectDatabase = async () => {
    if (isConnected) {
        console.log('📁 Database already connected');
        return;
    }

    try {
        console.log(`MONGODB_URI: ${process.env.MONGODB_URI}`);
        const db = await mongoose.connect(process.env.MONGODB_URI, options);
        //need to replace process.env.MONGODB_URI with the connection string in double quotes 
        //for now because dotenv isn't correctly configured yet
        isConnected = true;
        console.log(`✅ MongoDB Connected @: ${db.connection.host}`);
        console.log(`📊 Using Database: ${db.connection.name}`);

        mongoose.connection.on('error', (err) => {
            console.error('❌ MongoDB connection error:', err);
            isConnected = false;
        });

        mongoose.connection.on('disconnected', () => {
            console.log('📁 MongoDB disconnected');
            isConnected = false;
        });

        process.on('SIGINT', async () => {
            await mongoose.connection.close();
            console.log('📁 MongoDB connection closed through app termination good job');
            process.exit(0);
        });

    } catch (error) {
        console.error('❌ MongoDB connection failed! Please try again:', error.message);
        process.exit(1);
    }
};

export const getConnectionStatus = () => isConnected;

export default mongoose;