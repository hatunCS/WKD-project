
import { Router } from 'express';
const router = Router();

// GET all households (maybe for a specific user?)
router.get('/user/:userId', (req, res) => {
    res.json({ 
        message: `Get all households for user ${req.params.userId} - placeholder`,
        households: []
    });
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