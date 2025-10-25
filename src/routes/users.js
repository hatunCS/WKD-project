import { Router } from 'express';
const router = Router();

// GET all users
router.get('/', async (req, res) => { //Use async/await since db querying takes time
    try {
// Fetch all users from the MongoDB database
//Search the schema/user.js Mongoose model and find (blank=no filter) EVERYTHING. Store the result as allUsers
            const allUsers = await User.find({}) 
                .select('-googleId'); // Exclude sensitive googleId field that links the user to their Google account
            
            // Respond with success and user data
            res.json({
                success: true,
                count: users.length, //Number of total users
                users: users         //Returns an array of all the stored users information     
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
        
        // Return the user data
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
        
        // Step 2: Get all households this user belongs to
        const usersHouseholds = await Household.find({
            '_id': { $in: user.projectData.householdIds }
        });
        
        // Step 3: Collect all task IDs from those households
        const allTaskIds = usersHouseholds.flatMap(h => h.taskIds);
        
        // Step 4: Get tasks that are in those households AND assigned to this user
        const usersHouseholdTasks = await Task.find({
            '_id': { $in: allTaskIds },
            'assignedTo': req.params.id
        });
        
        res.json({ //return a JSON object that contains only HOUSEHOLD tasks that belong to the specified user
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

// GET all tasks assigned to a user ???
router.get('/:id/tasks', (req, res) => {
    res.json({ 
        message: `Get tasks for user ${req.params.id} - placeholder`,
        tasks: []
    });
});

// POST create new user (registration) - username, email, password, name
// DELETE AFTER OAUTH IS IMPLEMENTED OR KEEP FOR TESTING
router.post('/', (req, res) => {
    res.json({ 
        message: 'Create user - placeholder',
        user: {}
    });
});

// PUT update user profile - name, email, password, profilePicture, etc. 
router.put('/:id', (req, res) => {
    res.json({ 
        message: `Update user ${req.params.id} - placeholder`,
        user: {}
    });
});

// DELETE user account
router.delete('/:id', (req, res) => {
    res.json({ 
        message: `Delete user ${req.params.id} - placeholder`
    });
});

export default router;