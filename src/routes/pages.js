import express from "express";
const router = express.Router();

//console log to show that the router is loaded
console.log("!! Pages router loaded !!");

//landing page
router.get("/", (req, res) => {
    console.log("!! Landing page hit !!"); //ensure page is being requested properly
    res.render("index", {
        title: "Landing Page",
        currentPage: "landing",
        message: "Welcome to the landing page",
    });
});

//login page
router.get("/login", (req, res) => {
    res.render("login", {
        title: "Login Page",
        currentPage: "login",
        message: "Please login to your account",
    });
});

//register page
// router.get("/register", (req, res) => {
//     res.render("register", {
//         title: "Register Page",
//         currentPage: "register",
//         message: "Please register an account",
//     });
// });

//  task board page
router.get("/tasks", (req, res) => {
    res.render("tasks", {
        title: "Tasks Page",
        currentPage: "tasks",
        message: "Welcome to the task board",
    });
});

//admin page
router.get("/admin", (req, res) => {
    res.render("admin", {
        title: "Admin Page",
        currentPage: "admin",
        message: "Houshold Admin Page",
    });
});

//developer page
router.get("/developer", (req, res) => {
    res.render("developer", {
        title: "Developer Page",
        currentPage: "developer",
        message: "Meet the creators of this project",
    });
});

export default router;
