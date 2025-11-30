import { Router } from 'express';
import { developers } from '../data/developers.js';
const router = Router();

// GET all developers (for the grid on developer landing page)
router.get('/', (req, res) => {
        res.render('developer', { developers });
});

// GET specific developer details (resume, bio, etc.)
router.get('/:id', (req, res) => {
    const dev = developers.find(d => d.id === parseInt(req.params.id));
    res.json({ developer: dev });
});

// POST contact form submission for a specific developer
router.post('/:id/contact', (req, res) => {
    res.json({ 
        message: `Contact form submitted for developer ${req.params.id}`,
        success: true
    });
});

export default router;