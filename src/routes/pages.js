import express from "express";
import Task from '../models/schemas/task.js';
import Household from '../models/schemas/household.js'; // Import Household model
import { getHouseholdWithTasksAndMembers } from '../utils/householdHelpers.js';
import User from '../models/schemas/user.js';
import { requireAuth, requireNoAuth, attachUser, requireAdmin } from '../middleware/auth.js';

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

// Admin page
router.get("/admin", requireAdmin, (req, res) => {
    res.render("developer", { // Using developer.ejs as a placeholder for admin view
        title: "Admin Page",
        currentPage: "admin",
        message: "Household Admin Page",
        user: req.user // Pass user object to the template
    });
});

//Household Taskboard
router.get("/household-taskboard", async (req, res) => {
    try {
        const userId = req.user._id;
        const requestedHouseholdId = req.query.householdId;
        const message = req.query.message; 
        const messageType = req.query.messageType;

        console.log('--- HOUSEHOLD TASKBOARD ROUTE ---');
        console.log('Current User ID:', userId);

        // 1. Fetch all households the user belongs to
        const userHouseholds = await Household.find({ userIds: userId });
        console.log('User Households fetched:', userHouseholds.map(h => h.householdName));
        console.log('Number of user households:', userHouseholds.length);


        if (userHouseholds.length === 0) {
            return res.render("household-taskboard", {
                title: "Household Taskboard",
                currentPage: "household-taskboard",
                message: message || "Create or Join a Household",
                messageType: messageType || undefined,
                user: req.user,
                isPartOfHousehold: false
            });
        }

        let currentHousehold = null;

        // 2. Determine which household to display
        if (requestedHouseholdId) {
            currentHousehold = userHouseholds.find(h => h._id.toString() === requestedHouseholdId);
            if (!currentHousehold) {
                // If requested household not found or user not a member of it
                return res.render("404", {
                    title: "404 - Household Not Found",
                    currentPage: "404",
                    message: "The requested household was not found or you are not a member.",
                });
            }
        } else {
            // Default to the first household if none requested
            currentHousehold = userHouseholds[0];
        }
        
        // Ensure currentHousehold is explicitly passed to res.render if it was determined
        // Also ensure userHouseholds is passed only if defined for this path
        if (currentHousehold) {
            let tasks = await Task.find({ householdId: currentHousehold._id }).lean();
            const householdMembers = await User.find({ '_id': { $in: currentHousehold.userIds } });
            const householdName = currentHousehold.householdName;

            // Manually populate the assignedTo field for each task
            tasks = tasks.map(task => {
                if (task.assignedTo) {
                    const assignee = householdMembers.find(member => member._id.toString() === task.assignedTo.toString());
                    if (assignee) {
                        task.assignedTo = assignee;
                    }
                }
                return task;
            });

            console.log('--- RENDERING HOUSEHOLD TASKBOARD ---');
            console.log('userHouseholds passed to EJS:', userHouseholds);
            console.log('currentHousehold passed to EJS:', currentHousehold);
            console.log('currentHousehold._id passed to EJS:', currentHousehold._id);

            res.render("household-taskboard", {
                title: "Household Taskboard",
                currentPage: "household-taskboard",
                message: message || "Household Tasks",
                messageType: messageType || undefined,
                tasks: tasks,
                householdMembers: householdMembers,
                householdName: householdName,
                user: req.user,
                householdId: currentHousehold._id,
                userId: req.user._id,
                userHouseholds: userHouseholds,
                isPartOfHousehold: true
            });
        } else {
            // This case should ideally be caught by the 404 renders above,
            // but as a fallback for unexpected scenarios.
            return res.render("404", {
                title: "404 - Unknown Error",
                currentPage: "404",
                message: "An unexpected error occurred while determining the household.",
            });
        }

    } catch (error) {
        console.error("Error loading household taskboard:", error);
        res.status(500).send("Error loading household taskboard: " + error.message);
    }
});


//Meet the Developers Page
router.get("/developer", (req, res) => {
    res.render("developer", {
        title: "Developer Page",
        currentPage: "developer",
        message: "Meet the creators of this project",
        formData: {}
    });
});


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

// Create Household Page
router.get("/profile/create-household", async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Fetch households where user is an admin
        const adminHouseholds = await Household.find({ adminIds: userId });
        
        res.render("profile/create-household", {
            title: "Create Household",
            currentPage: "profile",
            message: req.query.message,
            messageType: req.query.messageType,
            inviteCode: req.query.inviteCode,
            user: req.user,
            activeTab: "create-household",
            adminHouseholds: adminHouseholds
        });
    } catch (error) {
        console.error("Error loading create household page:", error);
        res.render("profile/create-household", {
            title: "Create Household",
            currentPage: "profile",
            message: "Error loading page. Please try again.",
            messageType: "error",
            user: req.user,
            activeTab: "create-household",
            adminHouseholds: []
        });
    }
});

// Handle Create Household Form Submission
router.post("/profile/create-household", async (req, res) => {
    try {
        const { householdName } = req.body;
        const userId = req.user._id;

        if (!householdName || householdName.trim() === "") {
            return res.render("profile/create-household", {
                title: "Create Household",
                currentPage: "profile",
                message: "Household name cannot be empty.",
                messageType: "error",
                user: req.user,
                activeTab: "create-household"
            });
        }

        // Generate random 5 character invite code (alphanumeric, uppercase)
        const inviteCode = Math.random().toString(36).substring(2, 7).toUpperCase();

        // Create new household
        const newHousehold = new Household({
            householdId: `h-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            householdName: householdName.trim(),
            userIds: [userId],
            adminIds: [userId],
            inviteCode: inviteCode
        });

        await newHousehold.save();

        // Update user's householdIds
        req.user.projectData.householdIds.push(newHousehold._id);
        await req.user.save();

        // Redirect with success message
        res.redirect(`/profile/create-household?message=Household created successfully!&messageType=success&inviteCode=${inviteCode}`);

    } catch (error) {
        console.error("Error creating household:", error);
        res.render("profile/create-household", {
            title: "Create Household",
            currentPage: "profile",
            message: "Error creating household. Please try again.",
            messageType: "error",
            user: req.user,
            activeTab: "create-household"
        });
    }
});

// Handle Join Household via Invite Code
router.post("/household-taskboard/join", async (req, res) => {
    try {
        const { inviteCode } = req.body;
        const userId = req.user._id;

        if (!inviteCode || inviteCode.trim() === "") {
            return res.render("household-taskboard", {
                title: "Household Taskboard",
                currentPage: "household-taskboard",
                message: "Invite code cannot be empty.",
                messageType: "error",
                user: req.user,
                isPartOfHousehold: false
            });
        }

        // Find household by invite code (case-insensitive)
        const household = await Household.findOne({ 
            inviteCode: inviteCode.trim().toUpperCase() 
        });

        if (!household) {
            return res.render("household-taskboard", {
                title: "Household Taskboard",
                currentPage: "household-taskboard",
                message: "Invalid invite code. Please check and try again.",
                messageType: "error",
                user: req.user,
                isPartOfHousehold: false
            });
        }

        // Check if user is already a member
        const isAlreadyMember = household.userIds.some(id => id.equals(userId));
        
        if (isAlreadyMember) {
            return res.render("household-taskboard", {
                title: "Household Taskboard",
                currentPage: "household-taskboard",
                message: "You are already a member of this household!",
                messageType: "error",
                user: req.user,
                isPartOfHousehold: false
            });
        }

        // Add user to household as a regular member (not admin)
        household.userIds.push(userId);
        await household.save();

        // Add household to user's householdIds
        req.user.projectData.householdIds.push(household._id);
        await req.user.save();

        // Redirect to household taskboard with success message
        res.redirect(`/household-taskboard?householdId=${household._id}&message=Successfully joined ${household.householdName}!&messageType=success`);

    } catch (error) {
        console.error("Error joining household:", error);
        res.render("household-taskboard", {
            title: "Household Taskboard",
            currentPage: "household-taskboard",
            message: "Error joining household. Please try again.",
            messageType: "error",
            user: req.user,
            isPartOfHousehold: false
        });
    }
});
export default router;
