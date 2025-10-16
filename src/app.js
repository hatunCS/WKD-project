import express from "express";
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;

//setting EJS as template engine
app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));

// static files from public
app.use(express.static(path.join(import.meta.dirname, "public")));

//landing page
app.get("/", (req, res) => {
    res.render("index", {
        title: "Landing Page",
        currentPage: "landing",
        message: "Welcome to the landing page",
    });
});

//login page
app.get("/login", (req, res) => {
    res.render("login", {
        title: "Login Page",
        currentPage: "login",
        message: "Please login to your account",
    });
});

//register page
// app.get("/register", (req, res) => {
//     res.render("register", {
//         title: "Register Page",
//         currentPage: "register",
//         message: "Please register an account",
//     });
// });

//  task board page
app.get("/tasks", (req, res) => {
    res.render("tasks", {
        title: "Tasks Page",
        currentPage: "tasks",
        message: "Welcome to the task board",
    });
});

//admin page
app.get("/admin", (req, res) => {
    res.render("admin", {
        title: "Admin Page",
        currentPage: "admin",
        message: "Houshold Admin Page",
    });
});

//developer page
app.get("/developer", (req, res) => {
    res.render("developer", {
        title: "Developer Page",
        currentPage: "developer",
        message: "Meet the creators of this project",
    });
});

//
//404 page
app.use((req, res) => {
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
