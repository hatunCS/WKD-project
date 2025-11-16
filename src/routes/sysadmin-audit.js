import { Router } from 'express';
import requireSysAdmin from '../middleware/sysadmin-auth.js';
import AdminAuditLog from '../models/schemas/AdminAuditLog.js';

const router = Router();

// Render the audit log page
router.get('/audit', requireSysAdmin, async (req, res) => {
  try {
    res.render('sysadmin-audit-log', {
        title: 'Admin Audit Log',
        currentPage: 'sysadmin-audit',
        user: req.user
    });
  } catch (error) {
    res.status(500).render('404', { 
        title: 'Error',
        currentPage: 'error',
        user: req.user,
        message: 'Error loading audit log' 
    });
  }
});

// API route to get audit logs
router.get('/api/audit-logs', requireSysAdmin, async (req, res) => {
  try {
    const logs = await AdminAuditLog.find({})
      .populate('adminUser targetUser')
      .sort({ timestamp: -1 })
      .limit(100);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching audit logs' });
  }
});

export default router;
