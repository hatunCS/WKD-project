import { Router } from 'express';
import requireSysAdmin from '../middleware/sysadmin-auth.js';
import User from '../models/schemas/user.js';
import Household from '../models/schemas/household.js';
import { Parser } from 'json2csv';

const router = Router();

// Render the export page
router.get('/export', requireSysAdmin, (req, res) => {
    res.render('sysadmin-export', {
        title: 'Export Data',
        currentPage: 'sysadmin-export',
        user: req.user
    });
});

// NEW - Data export routes
router.get('/api/users/export/csv', requireSysAdmin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password').lean();
    const parser = new Parser();
    const csv = parser.parse(users);
    
    res.header('Content-Type', 'text/csv');
    res.attachment('users-export.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: 'Error exporting users' });
  }
});

router.get('/api/households/export/csv', requireSysAdmin, async (req, res) => {
  try {
    const households = await Household.find({}).populate('owner members').lean();
    const parser = new Parser();
    const csv = parser.parse(households);
    
    res.header('Content-Type', 'text/csv');
    res.attachment('households-export.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: 'Error exporting households' });
  }
});

export default router;
