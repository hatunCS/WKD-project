import express from "express";
import path from "path";


//get page routes
import pageRoutes from "./routes/pages.js";

//API routes
import taskRoutes from "./routes/tasks.js";
import householdRoutes from "./routes/household.js";
import developersPage from "./routes/developers.js";
console.log("!! API routes loaded !!");

//import MongoDB connection
//import { connectDatabase } from './data/database.js'

const app = express();
const PORT = process.env.PORT || 3000;

//connect to MongoDB
//await connectDatabase(); 
//uncommented without proper config in /data/database.js
//will crash the app

//setting EJS as template engine
app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));

// static files from public
app.use(express.static(path.join(import.meta.dirname, "public")));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//using page routes
app.use("/", pageRoutes); //stays excluding the api part

//api RESTful endpoints
app.use("/api/tasks", taskRoutes);  //should include the api part because it differentiates api calls from regular page routes
app.use("/api/household", householdRoutes); //should include the api part because it differentiates api calls from regular page routes
app.use("/api/developers", developersPage); //should include the api part because it differentiates api calls from regular page routes
app.use("/api/users", developersPage); //should include the api part because it differentiates api calls from regular page routes
//
//404 page
app.use((req, res) => {
    console.log(`!! 404 - Page not found: ${req.originalUrl} !!`);
    res.status(404).render("404", {
        title: "404 - Page Not Found",
        currentPage: "404",
        message: "This page doesnt exist. please try again",
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
