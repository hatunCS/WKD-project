import express from "express";
import Task from '../models/schemas/task.js';

const router = express.Router();

//console log to show that the router is loaded
console.log("!! Pages router loaded !!");

// //landing page
// router.get("/", (req, res) => {
//     console.log("!! Landing page hit !!"); //ensure page is being requested properly
//     res.render("index", {
//         title: "Landing Page",
//         currentPage: "landing",
//         message: "Welcome to the landing page",
//     });
// });

//login page
router.get("/login", (req, res) => {
    res.render("login", {
        title: "Login Page",
        currentPage: "login",
        message: "Please login to your account or sign up!",
    });
});

//register page
    router.get("/register", (req, res) => {
     res.render("register", {
         title: "Register Page",
         currentPage: "register",
         message: "Please register an account",
     });
});

// To the user's personal taskboard page
router.get("/personal-taskboard", async (req, res) => {
    let tasks;

    try{
        // TODO: Fetch tasks from the database for the logged-in user
        tasks = await Task.find({ owner: req.user._id });
    } catch (error){
        // TODO: replace sample data with an error handling mechanism
        tasks = [
            { id: 1, title: "Sample Task 1", status: "nextUp" },
            { id: 2, title: "Sample Task 2", status: "inProgress" },
            { id: 3, title: "Sample Task 3", status: "pendingReview" },
            { id: 4, title: "Sample Task 4", status: "completed" }
        ]
    }

    res.render("personal-taskboard", {
        title: "Taskboard",
        currentPage: "personal-taskboard",
        message: "Welcome to the taskboard",
        tasks
    });
});

// //admin page
// router.get("/admin", (req, res) => {
//     res.render("admin", {
//         title: "Admin Page",
//         currentPage: "admin",
//         message: "Household Admin Page",
//     });
// }); 

//Household Taskboard
router.get("/household-taskboard", (req, res) => {
    res.render("household-taskboard", {
        title: "Household Taskboard Page ",
        currentPage: "household-taskboard",
        message: "Household Taskboard Page",
    });
});

//Meet the Developers Page
router.get("/developer", (req, res) => {
    res.render("developer", {
        title: "Developer Page",
        currentPage: "developer",
        message: "Meet the creators of this project",
    });
});

export default router;
