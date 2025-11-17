import express from "express";
import Task from '../models/schemas/task.js';
import { getHouseholdWithTasksAndMembers } from '../utils/householdHelpers.js';
import User from '../models/schemas/user.js';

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
router.get("/personal-taskboard", async (req, res) => {
    try {
        // Assuming user is authenticated and user ID is available in req.user.id
        const userId = req.user.id;

        const tasks = await Task.find({ assignedTo: userId, householdId: null });

        res.render("personal-taskboard", {
            title: "Personal Taskboard",
            currentPage: "personal-taskboard",
            message: "Welcome To Your Taskboard",
            tasks: tasks,
            user: req.user
        });
    } catch (error) {
        console.error('Error loading personal taskboard:', error);
        res.status(500).send("Error loading personal taskboard");
    }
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
router.get("/household-taskboard", async (req, res) => {
    try {
        // Use the same helper function as test-board
        const data = await getHouseholdWithTasksAndMembers('household001');
        
        if (!data) {
            return res.status(404).render("404", {
                title: "404 - Household Not Found",
                currentPage: "404",
                message: "Household not found",
            });
        }
        
        res.render("household-taskboard", {
            title: "Household Taskboard",
            currentPage: "household-taskboard",
            message: "Household Taskboard Page",
            tasks: data.tasks,
            householdMembers: data.members,
            household: data.household
        });
    } catch (error) {
        console.error('Error loading household taskboard:', error);
        res.status(500).send("Error loading household taskboard");
    }
});

//Meet the Developers Page
router.get("/developer", (req, res) => {
    res.render("developer", {
        title: "Developer Page",
        currentPage: "developer",
        message: "Meet the creators of this project",
    });
});

// //Dev Testing page - not for user view! 
// router.get("/dev-testing", (req, res) => {
//     res.render("dev-testing", {
//         title: "Developer Testing Page",
//         currentPage: "developer testing",
//         message: "For Developer Use Only!",
//     });
// });

//Testing taskboard page - not for user view! 
// router.get("/test-board", async (req, res) => {
//     try {
//         const data = await getHouseholdWithTasksAndMembers('household001');
        
//         if (!data) {
//             return res.status(404).render("404", {
//                 title: "404 - Household Not Found",
//                 currentPage: "404",
//                 message: "Test household not found",
//             });
//         }
        
//         res.render("test-board", {
//             title: "Testing Taskboard",
//             currentPage: "developer testing",
//             message: "For Developer Use Only!",
//             tasks: data.tasks,
//             householdMembers: data.members,
//             household: data.household
//         });
//     } catch (error) {
//         console.error('Error loading test board:', error);
//         res.status(500).send("Error loading test board");
//     }
// });

//User's profile page
router.get("/profile", async (req, res) => {
    try {
        // User is already authenticated; data is in req.user
        const user = req.user;

        res.render("profile/user-profile", {
            title: "My Profile",
            currentPage: "profile",
            message: "Profile and Settings",
            user: user,
            activeTab: "profile",
            ...req.query // Pass query params like 'success' or 'error' to the template
        });

    } catch (error) {
        console.error("Error loading profile page:", error);
        res.status(500).send("Error loading profile page");
    }
});

//System Admin Page (for developers only)
router.get("/profile/sys-admin", (req, res) => {
    // REIMPLEMENT THE CODE BELOW AFTER SYS ADMIN PRIVILEGES ARE REINSTATED
    // if (req.user.role !== "developer") {
    //     return res.status(403).send("Forbidden");
    // }

    res.render("profile/sys-admin", {
        title: "System Admin",
        currentPage: "sys-admin",
        message: "For Developers only",
        user: req.user,
        activeTab: "sys-admin"
    });
});

//User's Prefences & Account Settings
router.get("/profile/preferences", async (req, res) => {
    try {
        res.render("profile/preferences", {
            title: "Preferences",
            currentPage: "profile",
            message: "User Preferences",
            user: req.user,
            activeTab: "preferences",
            ...req.query // Pass query params like 'success' or 'error' to the template
        });
    } catch (error) {
        console.error("Error loading preferences page:", error);
        res.status(500).send("Error loading preferences page");
    }
});


export default router;
