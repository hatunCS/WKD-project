import { Router } from 'express';
const router = Router();

// GET all users
router.get('/', async (req, res) => { //Use async/await since db querying takes time
    try {
        // Fetch all users from the MongoDB database
        // Search the schema/user.js Mongoose model and find (blank=no filter) EVERYTHING. Store the result as allUsers
        const allUsers = await User.find({}) 
            .select('-googleId'); // Exclude sensitive googleId field that links the user to their Google account
        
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
        const user = await User.findById(req.params.id)
            .select('-googleId'); // Exclude sensitive googleId field that links the user to their Google account
        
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
router.get('/:id/households', async (req, res) => {
    try {
        // Step 1: Find the user
        const user = await User.findById(req.params.id)
            .select('projectData.householdIds');
        
        // If user not found, return 404
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Step 2: If user was found, Find all households that this user belongs to (searching in schema household.js)
        const usersHouseholds = await Household.find({
            '_id': { $in: user.projectData.householdIds }
        });
        
        // Step 3: Respond with household data
        res.json({
            success: true,
            count: usersHouseholds.length,        // user belongs to [count] households
            households: usersHouseholds           // return array containing info on all the households this user belongs to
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
        const user = await User.findById(req.params.id)
            .select('projectData.householdIds');
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Step 2: Query tasks directly - tasks that belong to user's households AND are assigned to them
        const usersHouseholdTasks = await Task.find({
            householdId: { $in: user.projectData.householdIds },
            assignedTo: req.params.id
        });
        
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
        // Step 1: Find the user in the user.js schema
        const user = await User.findById(req.params.id)
            .select('projectData.taskIds');
        
        // If user not found in the user.js schema, return 404
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Step 2: Find all personal tasks (tasks with NO householdId)
        const personalTasks = await Task.find({
            '_id': { $in: user.projectData.taskIds },
            'householdId': null  // Only tasks without a household
        });
        
        // Step 3: Respond witha JSON object containing personal tasks
        res.json({
            success: true,
            count: personalTasks.length,
            tasks: personalTasks
        });
    
        //Tasks may ahve existed in the db,but there was an issue fetching that task
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching personal tasks',
            error: error.message
        });
    }
});


// GET all tasks assigned to a user (Regardless if its a private or household-assigned task)
router.get('/:id/tasks', async (req, res) => {
    try {
        const allUserTasks = await Task.find({
            assignedTo: req.params.id })
        // }).sort({ status: 1, priority: -1, dueDate: 1 }); // Sort by status, then priority, then due date
        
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
        
        // Step 2: Check if user with this email already exists
        const existingUser = await User.findByEmail(email);
        
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'User with this email already exists'
            });
        }
        
        // Step 3: Create new user (without OAuth for now)
        const newUser = new User({
            googleId: `temp-${Date.now()}`, // Temporary placeholder until OAuth is implemented
            email,
            name,
            firstName,
            lastName,
            picture: picture || null
        });
        
        // Step 4: Save user to database
        await newUser.save();
        
        // Step 5: Return created user (exclude sensitive fields)
        const createdUser = await User.findById(newUser._id)
            .select('-googleId');
        
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            user: createdUser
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
        const updatedUser = await User.findById(req.params.id)
            .select('-googleId');
        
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