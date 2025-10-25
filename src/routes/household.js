
import { Router } from 'express';
const router = Router();

// GET all households
router.get('/user/:userId', (req, res) => {
    res.json({ 
        message: `Get all households for user ${req.params.userId} - placeholder`,
        households: []
    });
});

// GET all tasks for a specific household (All Household Tasks Handler)
router.get('/household/:householdId', async (req, res) => {
    try {
// Step 1: Find the household
        const household = await Household.findOne({
            householdId: req.params.householdId  // Search DB for a doc that has a householdID field that matches the value from req.params.householdId
        });

// If householdID cannot be found in DB, return 404
        if (!household) {
            return res.status(404).json({
                success: false,
                message: 'Household not found'
            });
        }

// Step 2: If the householdID was found, find all the tasks associated with this householdID        
        const tasks = await Task.find({
            '_id': { $in: household.taskIds }
        });

// Step 3: respond with a JSON object that contains:        
        res.json({
            success: true,                                  //A success indicator
            householdName: household.householdName,         //The name of the household
            count: tasks.length,                            //Total # of tasks found
            tasks: tasks                                    // The complete array of the task document (specific to that householdID)
        });

// If any errors occur, handle it like below:
    } catch (error) {
        res.status(500).json({ 
            success: false,                    // Indicates the operation failed
            message: 'Error fetching tasks',   // User-friendly error message
            error: error.message               // Debugging error message
        });
    }
});

// GET a specific household details
router.get('/:id', (req, res) => {
    res.json({ 
        message: `Get household ${req.params.id} - placeholder`,
        household: {}
    });
});

// GET all members of a household (with their roles)
router.get('/:id/members', (req, res) => {
    res.json({ 
        message: `Get members of household ${req.params.id} - placeholder`,
        members: []  // Each member would have: { userId, name, role: 'admin' or 'resident' }
    });
});

// POST create new household
router.post('/', (req, res) => {
    // Body would include: { name: "Smith Family", createdBy: userId }
    // Creator automatically becomes admin/head of household
    res.json({ 
        message: 'Create household - placeholder',
        household: {}
    });
});

// PUT update household info (name, settings, etc.)
router.put('/:id', (req, res) => {
    res.json({ 
        message: `Update household ${req.params.id} - placeholder`,
        household: {}
    });
});

// POST add/invite member to household
router.post('/:id/members', (req, res) => {
    // Body: { userId: 10, role: 'resident' }
    res.json({ 
        message: `Add member to household ${req.params.id} - placeholder`,
        household: {}
    });
});

// PUT update member role (promote to admin, demote to resident)
router.put('/:id/members/:userId', (req, res) => {
    res.json({ 
        message: `Update role for user ${req.params.userId} in household ${req.params.id} - placeholder`,
        member: {}
    });
});

// DELETE remove member from household
router.delete('/:id/members/:userId', (req, res) => {
    res.json({ 
        message: `Remove user ${req.params.userId} from household ${req.params.id} - placeholder`
    });
});

// DELETE household (probably only admin/head can do this)
router.delete('/:id', (req, res) => {
    res.json({ 
        message: `Delete household ${req.params.id} - placeholder`
    });
});

export default router;