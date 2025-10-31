// import mongoose from 'mongoose';
// import dotenv from 'dotenv';

// dotenv.config();

// // MongoDB connection options
// // mongodb+srv:// URIs handle TLS automatically
// const options = {
//     serverSelectionTimeoutMS: 5000,
//     socketTimeoutMS: 45000,
//     maxPoolSize: 10
// };

// // Connection status tracking
// let isConnected = false;

// export const connectDatabase = async () => {
//     if (isConnected) {
//         console.log('📁 Database already connected');
//         return;
//     }

//     try {
//         const db = await mongoose.connect("mongodb+srv://WKD_User:CSC330@ykd-cluster.zuvtzsp.mongodb.net/?appName=YKD-CLUSTER", options);
//         //need to replace process.env.MONGODB_URI with the connection string in double quotes 
//         //for now because dotenv isn't correctly configured yet
//         isConnected = true;
//         console.log(`✅ MongoDB Connected: ${db.connection.host}`);
//         console.log(`📊 Database: ${db.connection.name}`);

//         mongoose.connection.on('error', (err) => {
//             console.error('❌ MongoDB connection error:', err);
//             isConnected = false;
//         });

//         mongoose.connection.on('disconnected', () => {
//             console.log('📁 MongoDB disconnected');
//             isConnected = false;
//         });

//         process.on('SIGINT', async () => {
//             await mongoose.connection.close();
//             console.log('📁 MongoDB connection closed through app termination');
//             process.exit(0);
//         });

//     } catch (error) {
//         console.error('❌ MongoDB connection failed:', error.message);
//         process.exit(1);
//     }
// };

// export const getConnectionStatus = () => isConnected;

// export default mongoose;