const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

//setting EJS as template engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// static files from public
// app.use(express.static(path.join(__dirname, "public")));

//landing page
app.get("/", (req, res) => {
    res.render("index", {
        title: "Landing Page",
        currntPage: "landing",
        message: "Welcome to the landing page",
    });
});

//login page
app.get("/login", (req, res) => {
    res.render("login", {
        title: "Login Page",
        currntPage: "login",
        message: "Please login to your account",
    });
});

//register page
// app.get("/register", (req, res) => {
//     res.render("register", {
//         title: "Register Page",
//         currntPage: "register",
//         message: "Please register an account",
//     });
// });

//  task board page
app.get("/task", (req, res) => {
    res.render("Task_board", {
        title: "Home Page",
        currntPage: "home",
        message: "Welcome to the task board",
    });
});

//admin page
app.get("/admin", (req, res) => {
    res.render("admin", {
        title: "Admin Page",
        currntPage: "admin",
        message: "Houshold Admin Page",
    });
});

//developer page
app.get("/developer", (req, res) => {
    res.render("developer", {
        title: "Developer Page",
        currntPage: "developer",
        message: "Meet the creators of this project",
    });
});

//
//404 page
app.use((req, res) => {
    res.status(404).render("404", {
        title: "404 - Page Not Found",
        currntPage: "404",
        message: "This page doesnt exist. please try again",
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
