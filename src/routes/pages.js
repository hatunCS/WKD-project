import express from "express";
import Task from '../models/schemas/task.js';

const router = express.Router();

//console log to show that the router is loaded
console.log("!! Pages router loaded !!");

//login page
router.get("/", (req, res) => {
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
router.get("/personal-taskboard", (req, res) => {
    res.render("personal-taskboard", {
        title: "Personal Taskboard",
        currentPage: "personal-taskboard",
        message: "Welcome To Your Taskboard",
        tasks: [] // TODO: return task object list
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

//Dev Testing page - not for user view! 
router.get("/dev-testing", (req, res) => {
    res.render("dev-testing", {
        title: "Developer Testing Page",
        currentPage: "developer testing",
        message: "For Developer Use Only!",
    });
});
export default router;
