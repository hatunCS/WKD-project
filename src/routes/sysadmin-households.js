import { Router } from 'express';
import requireSysAdmin from '../middleware/sysadmin-auth.js';
import Household from '../models/schemas/household.js';

const router = Router();

// Render the household management list page
router.get('/households', requireSysAdmin, (req, res) => {
  res.render('sysadmin-household-management', {
    title: 'Household Management',
    currentPage: 'sysadmin-households',
    user: req.user
  });
});

// API route to get all households
router.get('/api/households', requireSysAdmin, async (req, res) => {
  try {
    const households = await Household.find({}).populate('owner members');
    res.json(households);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching households' });
  }
});

// API route to get a single household
router.get('/api/households/:id', requireSysAdmin, async (req, res) => {
  try {
    const household = await Household.findById(req.params.id)
      .populate('owner members');
    res.json(household);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching household' });
  }
});

// Render the household detail page
router.get('/households/:id', requireSysAdmin, async (req, res) => {
  try {
    const household = await Household.findById(req.params.id)
      .populate('owner members');
    res.render('sysadmin-household-detail', {
      title: `Household: ${household.name}`,
      currentPage: 'sysadmin-household-detail',
      user: req.user,
      household
    });
  } catch (error) {
    res.status(500).render('404', { 
        title: 'Error',
        currentPage: 'error',
        user: req.user,
        message: 'Error loading household' 
    });
  }
});

export default router;

