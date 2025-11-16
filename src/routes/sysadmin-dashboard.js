import { Router } from 'express';
import requireSysAdmin from '../middleware/sysadmin-auth.js';
import User from '../models/schemas/user.js';
import Household from '../models/schemas/household.js';
import Task from '../models/schemas/task.js';

const router = Router();

// NEW - SysAdmin dashboard routes
router.get('/', requireSysAdmin, async (req, res) => {
  try {
    res.render('sysadmin-dashboard', { title: 'SysAdmin Dashboard', currentPage: 'sysadmin-dashboard' });
  } catch (error) {
    res.status(500).render('404', { message: 'Error loading dashboard' });
  }
});

router.get('/api/stats', requireSysAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalHouseholds = await Household.countDocuments();
    const totalTasks = await Task.countDocuments();
    
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dailyActiveUsers = await User.countDocuments({ 
      lastLogin: { $gte: oneDayAgo } 
    });
    
    res.json({ totalUsers, totalHouseholds, totalTasks, dailyActiveUsers });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching stats' });
  }
});

export default router;
