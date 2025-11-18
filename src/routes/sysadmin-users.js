import { Router } from 'express';
import requireSysAdmin from '../middleware/sysadmin-auth.js';
import User from '../models/schemas/user.js';
import AdminAuditLog from '../models/schemas/AdminAuditLog.js';

const router = Router();

// Render the user management page
router.get('/users', requireSysAdmin, (req, res) => {
  res.render('sysadmin-user-management', {
    title: 'User Management',
    currentPage: 'sysadmin-users',
    user: req.user
  });
});

// API route to get all users
router.get('/api/users', requireSysAdmin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching users' });
  }
});

// API route to ban a user
router.post('/api/users/:id/ban', requireSysAdmin, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isBanned: true });
    
    // Log the action
    await AdminAuditLog.create({
      adminUser: req.user._id,
      action: 'BAN_USER',
      targetUser: req.params.id,
      description: `User ${req.params.id} banned by sysadmin ${req.user.email}`
    });
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error banning user' });
  }
});

// API route to unban a user
router.post('/api/users/:id/unban', requireSysAdmin, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isBanned: false });
    
    await AdminAuditLog.create({
      adminUser: req.user._id,
      action: 'UNBAN_USER',
      targetUser: req.params.id,
      description: `User ${req.params.id} unbanned by sysadmin ${req.user.email}`
    });
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Error unbanning user' });
  }
});

export default router;
