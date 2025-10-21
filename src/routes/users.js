import { Router } from 'express';
const router = Router();

// GET all users
router.get('/', (req, res) => {
    res.json({ 
        message: 'Get all users - placeholder',
        users: []
    });
});

// GET a specific user
router.get('/:id', (req, res) => {
    res.json({ 
        message: `Get user ${req.params.id} - placeholder`,
        user: {}  // { id, username, email, name, createdAt, etc. }
    });
});

// GET all households a user belongs to
router.get('/:id/households', (req, res) => {
    res.json({ 
        message: `Get households for user ${req.params.id} - placeholder`,
        households: []  // Each with: { householdId, name, role: 'admin' or 'resident' } ???
    });
});

// GET all tasks assigned to a user ???
router.get('/:id/tasks', (req, res) => {
    res.json({ 
        message: `Get tasks for user ${req.params.id} - placeholder`,
        tasks: []
    });
});

// POST create new user (registration) - username, email, password, name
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