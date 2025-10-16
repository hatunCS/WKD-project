import { Router } from 'express';
const router = Router();

// GET all tasks for a specific household
router.get('/household/:householdId', (req, res) => {
    res.json({ 
        message: `Get all tasks for household ${req.params.householdId} - placeholder`,
        tasks: []
    });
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