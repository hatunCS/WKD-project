import express from "express";
import path from "path";
import dotenv from "dotenv";
import winston from "winston";

// Load environment variables
dotenv.config({ path: path.resolve(import.meta.dirname, "../.env") });

// Import authentication
import passport from "./config/passport.js";
import sessionConfig from "./config/session.js";

//get page routes
import pageRoutes from "./routes/pages.js";
import authRoutes from "./routes/auth.js";

//API routes
import taskRoutes from "./routes/tasks.js";
import householdRoutes from "./routes/household.js";
import developersPage from "./routes/developers.js";
import usersRoutes from './routes/users.js';
import sysadminRoutes from "./routes/sysadmin.js";

import { attachUser } from "./middleware/auth.js";

//import MongoDB connection
import { connectDatabase } from "./config/database.js";

const app = express();
const PORT = process.env.PORT || 3000;

//connect to MongoDB
await connectDatabase();
//uncommented without proper config in /data/database.js
//will crash the app

//setting EJS as template engine
app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));

// static files from public
app.use(express.static(path.join(import.meta.dirname, "public")));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware (must come before passport)
app.use(sessionConfig);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Make user info available in templates
app.use(attachUser);

//using page routes
app.use("/", pageRoutes);
app.use("/tasks", taskRoutes);
app.use("/household", householdRoutes);
app.use("/developers", developersPage);
app.use("/auth", authRoutes); //connects to google oauth routes

//api RESTful endpoints
app.use("/api/tasks", taskRoutes); //should include the api part because it differentiates api calls from regular page routes
app.use("/api/household", householdRoutes); //should include the api part because it differentiates api calls from regular page routes
app.use("/api/developers", developersPage); //should include the api part because it differentiates api calls from regular page routes
app.use("/api/users", usersRoutes); //should include the api part because it differentiates api calls from regular page routes
app.use("/sysadmin", sysadminRoutes);
//
//404 page
app.use((req, res) => {
    console.log(`!! 404 - Page not found: ${req.originalUrl} !!`);
    res.status(404).render("404", {
        title: "404 - Page Not Found",
        currentPage: "404",
        user: res.locals.user, // Pass user object to the template
        message: "This page doesnt exist. please try again",
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`📝 Environment: ${process.env.NODE_ENV}`);
    console.log(
        `🔐 Google OAuth: ${
            process.env.GOOGLE_CLIENT_ID ? "Configured" : "Not configured"
        }`
    );
});

//config for vm logs
// Configure Winston logger for production
const logger = winston.createLogger({
    level: "info",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),
    defaultMeta: { service: "team-project" },
    transports: [
        new winston.transports.File({
            filename: "logs/error.log",
            level: "error",
        }),
        new winston.transports.File({ filename: "logs/combined.log" }),
    ],
});

// Add console logging in development
if (process.env.NODE_ENV !== "production") {
    logger.add(
        new winston.transports.Console({
            format: winston.format.simple(),
        })
    );
}

// Replace console.log with logger
// console.log('Server started') becomes:
logger.info("Server started", {
    port: PORT,
    environment: process.env.NODE_ENV,
});
