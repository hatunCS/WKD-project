import Household from '../models/schemas/household.js';
import task from '../models/schemas/task.js';
import Task from '../models/schemas/task.js';
import { Router } from 'express';
const router = Router();

// GET all tasks for a specific household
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

// GET all tasks assigned to a specific user
router.get('/user/:userId', (req, res) => {
    res.json({ 
        message: `Get all tasks for user ${req.params.userId} - placeholder`,
        tasks: []
    });
});

// GET a single task by ID
router.get('/:id', (req, res) => {
    res.json({ 
        message: `Get task ${req.params.id} - placeholder`,
        task: {}
    });
});

// POST create new task
router.post('/', (req, res) => {
    // householdId can be null for personal tasks
    res.json({ 
        message: 'Create task - placeholder',
        task: {}
    });
});

// PUT update task (for dragging, reassigning, editing)
router.put('/:id', (req, res) => {
    res.json({ 
        message: `Update task ${req.params.id} - placeholder`,
        task: {}
    });
});

// DELETE task
router.delete('/:id', (req, res) => {
    res.json({ 
        message: `Delete task ${req.params.id} - placeholder`,
        task: {}
    });
});

export default router;