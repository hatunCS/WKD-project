import Household from '../models/schemas/household.js';
import Task from '../models/schemas/task.js';
import User from '../models/schemas/user.js';
import { tasks as dummyTasks } from '../data/tasks.js';
import { users as dummyUsers } from '../data/users.js';
import { households as dummyHouseholds } from '../data/households.js';
import { Router } from 'express';
const router = Router();

// Toggle this to switch between dummy data and live database
const USE_DUMMY = process.env.USE_DUMMY_DATA === 'true';

// GET all users
router.get('/', async (req, res) => { //Use async/await since db querying takes time
    try {
        // Fetch all users from the MongoDB database
        // Search the schema/user.js Mongoose model and find (blank=no filter) EVERYTHING. Store the result as allUsers
        let allUsers; 
        if (USE_DUMMY) {
            // Return dummy users without googleId
            allUsers = dummyUsers.map(user => {
                const { googleId, ...userWithoutGoogleId } = user;
                return userWithoutGoogleId;
            });
        } else {
        
            allUsers  = await User.find({}) 
                .select('-googleId'); // Exclude sensitive googleId field that links the user to their Google account
        }    
            // Respond with success and user data
            res.json({
                success: true,
                count: allUsers.length, // Number of total users
                users: allUsers         // Returns an array of all the stored users information     
            });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
});

// GET a specific user
router.get('/:id', async (req, res) => {
    try {
        // Find user by ID
        let user;
        if (USE_DUMMY) {
            const foundUser = dummyUsers.find(u => u.googleId === req.params.id);
            if (foundUser) {
                const { googleId, ...userWithoutGoogleId } = foundUser;
                user = userWithoutGoogleId;
            }
        } else {        
            user = await User.findById(req.params.id)
                .select('-googleId'); // Exclude sensitive googleId field that links the user to their Google account
            }
        // return 404 because user does not exist in the database
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Return the user's data
        res.json({
            success: true,
            user: user
        });
        
    // User MAY exist in the database, but there was an error fetching the requested info from DB
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user',
            error: error.message
        });
    }
});

// GET all huoseholds a user belongs to
router.get('/:id/household', async (req, res) => {
    try {
        // Step 1: Find the user
        let user;
        let usersHouseholds;

        if (USE_DUMMY) {
            user = dummyUsers.find(u => u.googleId === req.params.id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            // Get user's household IDs
            const userHouseholdIds = user.projectData?.householdIds || [];
            
            // Find all households this user belongs to
            usersHouseholds = dummyHouseholds.filter(h => 
                userHouseholdIds.includes(h.householdId)
            );
        } else {        
            user = await User.findById(req.params.id)
                .select('projectData.householdIds');
        
            //Step 1: If user not found, return 404
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
        
        // Step 2: If user was found, Find all households that this user belongs to (searching in schema household.js)
            usersHouseholds = await Household.find({ // ##NEW## - Removed duplicate 'const'
                '_id': { $in: user.projectData.householdIds }
            });
        }
        
        // Step 3: Respond with household data
        res.json({
            success: true,
            count: usersHouseholds.length,
            households: usersHouseholds.map(h => {
                const isAdmin = USE_DUMMY 
                    ? h.adminIds && h.adminIds.includes(user.googleId)
                    : h.adminIds && h.adminIds.some(adminId => adminId.equals(user._id));
                
                return {
                    householdId: USE_DUMMY ? h.householdId : h._id,
                    householdName: h.householdName,
                    userRole: isAdmin ? 'admin' : 'resident'
                };
            })
        });

    // Error fetching the user requested        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user households',
            error: error.message
        });
    }
});

// GET all household tasks assigned to a specific user
router.get('/:id/tasks/household', async (req, res) => {
    try {
        // Step 1: Find the user and get their household IDs
        let user;
        let usersHouseholdTasks;

        if (USE_DUMMY) {
            user = dummyUsers.find(u => u.googleId === req.params.id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            const userHouseholdIds = user.projectData?.householdIds || [];
            
            // Find tasks that belong to user's households AND are assigned to them
            usersHouseholdTasks = dummyTasks.filter(task => { 
                const taskHouseholdId = task.householdId;
                const assignedToId = task.assignedTo;
                
                return taskHouseholdId && 
                       userHouseholdIds.includes(taskHouseholdId) && 
                       assignedToId === user._id;
            });
        } else {
            user = await User.findById(req.params.id) 
                .select('projectData.householdIds');
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
        
            // Step 2:Query tasks directly - tasks that belong to user's households AND are assigned to them
            usersHouseholdTasks = await Task.find({ 
                householdId: { $in: user.projectData.householdIds },
                assignedTo: req.params.id
            });
        }
        res.json({
            success: true,
            count: usersHouseholdTasks.length,
            tasks: usersHouseholdTasks
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching household tasks',
            error: error.message
        });
    }
});

// GET all PERSONAL/PRIVATE (non-household) tasks assigned to a user
router.get('/:id/tasks/personal', async (req, res) => {
    try {
        let personalTasks;
        
        if (USE_DUMMY) {
            const user = dummyUsers.find(u => u.googleId === req.params.id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            const userTaskIds = user.projectData?.taskIds || [];
            
            // Find personal tasks (no householdId)
            personalTasks = dummyTasks.filter(task => { // ##NEW## - Fixed to use flat householdId property
                const hasNoHousehold = !task.householdId;
                return userTaskIds.includes(task.taskId) && hasNoHousehold;
            });
        } else {
            const user = await User.findById(req.params.id)
                .select('projectData.taskIds');
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            personalTasks = await Task.find({
                '_id': { $in: user.projectData.taskIds },
                'householdId': null
            });
        }
        
        res.json({
            success: true,
            count: personalTasks.length,
            tasks: personalTasks
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching personal tasks',
            error: error.message
        });
    }
});


// GET all tasks assigned to a user (both private AND household-assigned tasks)
router.get('/:id/tasks', async (req, res) => {
    try {
        let allUserTasks;

        if (USE_DUMMY) {
            // ##NEW## - First find the user to get their _id
            const user = dummyUsers.find(u => u.googleId === req.params.id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            // Find all tasks assigned to this user using their _id
            allUserTasks = dummyTasks.filter(task =>
                task.assignedTo === user._id  // ##NEW## - Use user._id instead of req.params.id
            );
        } else {
            allUserTasks = await Task.find({
                assignedTo: req.params.id })
            // }).sort({ status: 1, priority: -1, dueDate: 1 }); // Sort by status, then priority, then due date
        }    
            
        res.json({
            success: true,
            count: allUserTasks.length,
            tasks: allUserTasks
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user tasks',
            error: error.message
        });
    }
});

// POST create new user (registration) - username, email, password, name
// DELETE AFTER OAUTH IS IMPLEMENTED OR KEEP FOR TESTING
// POST create new user
router.post('/', async (req, res) => {
    try {
        // Step 1: Extract user data from request body
        const { email, name, firstName, lastName, picture } = req.body;
         let newUser; // Use 'let' to conditionally assign from dummy data or database
        
        if (USE_DUMMY) {
        // Step 2: Check if user with this email already exists in dummy data
            const existingUser = dummyUsers.find(u => u.email === email);
            
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'User with this email already exists'
                });
            }
            
        // Step 3: Create new user in dummy data (without OAuth for now)
            const newGoogleId = `google0${dummyUsers.length + 1}`; // ##NEW## - Fixed to match format of existing dummy data (google001, google002, etc.)
            newUser = {
                googleId: newGoogleId, // Temporary placeholder until OAuth is implemented
                email,
                name,
                firstName,
                lastName,
                isActive: true,
                projectData: {
                    taskIds: [],
                    householdIds: [],
                    preferences: {
                        theme: "light",
                        notifications: true
                    },
                    stats: {
                        totalActions: 0,
                        completedTasks: 0
                    }
                },
                picture: picture || null
            };
            
        // Step 4: Add to dummy data array
            dummyUsers.push(newUser);
            
        // Step 5: Remove googleId for response (exclude sensitive fields)
            const { googleId, ...userWithoutGoogleId } = newUser;
            newUser = userWithoutGoogleId;
        } else {
        // Step 2:(FOR LIVE DB) Check if user with this email already exists
            const existingUser = await User.findByEmail(email);
            
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    message: 'User with this email already exists'
                });
            }
            
        // Step 3: (LIVE DB) Create new user (without OAuth for now)
            const newUserDoc = new User({
                googleId: `temp-${Date.now()}`, // Temporary placeholder until OAuth is implemented
                email,
                name,
                firstName,
                lastName,
                picture: picture || null
            });
            
        // Step 4: (LIVE DB) Save user to database
            await newUserDoc.save();
            
        // Step 5: (LIVE DB) Return created user (exclude sensitive fields)
            newUser = await User.findById(newUserDoc._id)
                .select('-googleId');
        }
        
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            user: newUser
        });
        
    } catch (error) {
        // Handle validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                error: error.message
            });
        }
        
        // Handle duplicate key errors
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'User with this email already exists'
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Error creating user',
            error: error.message
        });
    }
});

// PUT update user profile - name, email, password, profilePicture, etc. 
router.put('/:id', async (req, res) => {
    try {
        let updatedUser; // Use 'let' to conditionally assign from dummy data or database
        
        if (USE_DUMMY) {
            // Step 1: Find the user in dummy data
            const userIndex = dummyUsers.findIndex(u => u.googleId === req.params.id);
            
            if (userIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            // Step 2: Define which fields are allowed to be updated
            const allowedUpdates = ['name', 'firstName', 'lastName', 'email', 'picture'];
            
            // Only include fields that are in the request body AND are allowed
            allowedUpdates.forEach(field => {
                if (req.body[field] !== undefined) {
                    dummyUsers[userIndex][field] = req.body[field];
                }
            });
            
            // Step 6: Return updated user (exclude sensitive fields)
            const { googleId, ...userWithoutGoogleId } = dummyUsers[userIndex];
            updatedUser = userWithoutGoogleId;
        } else {
            // Step 1: Find the user
            const user = await User.findById(req.params.id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            // Step 2: Define which fields are allowed to be updated
            const allowedUpdates = ['name', 'firstName', 'lastName', 'email', 'picture'];
            const updates = {};
            
            // Only include fields that are in the request body AND are allowed
            allowedUpdates.forEach(field => {
                if (req.body[field] !== undefined) {
                    updates[field] = req.body[field];
                }
            });
            
            // Step 3: Update preferences if provided
            if (req.body.preferences) {
                if (req.body.preferences.theme) {
                    user.projectData.preferences.theme = req.body.preferences.theme;
                }
                if (req.body.preferences.notifications !== undefined) {
                    user.projectData.preferences.notifications = req.body.preferences.notifications;
                }
            }
            
            // Step 4: Apply updates to user
            Object.keys(updates).forEach(key => {
                user[key] = updates[key];
            });
            
            // Step 5: Save the updated user
            await user.save();
            
            // Step 6: Return updated user (exclude sensitive fields)
            updatedUser = await User.findById(req.params.id)
                .select('-googleId');
        }
        
        res.json({
            success: true,
            message: 'User profile updated successfully',
            user: updatedUser
        });
        
    } catch (error) {
        // If unable to validate, throw an error
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                error: error.message
            });
        }
        
        res.status(500).json({
            success: false,
            message: 'Error updating user profile',
            error: error.message
        });
    }
});


// DELETE user account
router.delete('/:id', async (req, res) => {
    try {
        if (USE_DUMMY) {
            // Find user in dummy data
            const userIndex = dummyUsers.findIndex(u => u.googleId === req.params.id);
            
            if (userIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            const user = dummyUsers[userIndex];
            
            // Remove user from all households in dummy data
            const userHouseholdIds = user.projectData?.householdIds || [];
            userHouseholdIds.forEach(householdId => {
                const household = dummyHouseholds.find(h => h.householdId === householdId);
                if (household) {
                    // Remove from userIds
                    if (household.userIds) { 
                        household.userIds = household.userIds.filter(id => id !== req.params.id);
                    }
                    // Remove from adminIds
                    if (household.adminIds) {
                        household.adminIds = household.adminIds.filter(id => id !== req.params.id);
                    }
                }
            });
            
            //Delete personel tasks from dummy data
            const personalTasksToDelete = dummyTasks.filter(task =>
                task.createdBy === req.params.id && 
                !task.householdId
            );
            personalTasksToDelete.forEach(task => {
                const taskIndex = dummyTasks.findIndex(t => t.taskId === task.taskId);
                if (taskIndex !== -1) dummyTasks.splice(taskIndex, 1);
            });
            
            // Unassign household tasks in dummy data
            dummyTasks.forEach(task => {
                if (task.assignedTo === req.params.id && task.householdId) {
                    task.assignedTo = null;
                }
            });
            
            // Delete user from dummy data
            dummyUsers.splice(userIndex, 1);
        } else {
            const user = await User.findById(req.params.id);
            
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }
            
            // Remove user from all households
            await Household.updateMany(
                { _id: { $in: user.projectData.householdIds } },
                { 
                    $pull: { 
                        userIds: req.params.id,
                        adminIds: req.params.id 
                    } 
                }
            );
            
            // Delete personal tasks
            await Task.deleteMany({ 
                createdBy: req.params.id,
                householdId: null 
            });
            // Unassign household tasks
            await Task.updateMany(
                { 
                    assignedTo: req.params.id,
                    householdId: { $ne: null } 
                },
                { $unset: { assignedTo: "" } }
            );
            
            // TODO: Delete invites when Invite schema is implemented
            // await Invite.deleteMany({
            //     $or: [
            //         { invitedBy: req.params.id },
            //         { acceptedBy: req.params.id }
            //     ]
            // });
            
            await User.findByIdAndDelete(req.params.id);
        }
        
        res.json({
            success: true,
            message: 'User account successfully deleted'
        });
        
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting user account',
            error: error.message
        });
    }
});

export default router;