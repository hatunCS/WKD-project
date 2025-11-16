import { Router } from 'express';
import requireSysAdmin from '../middleware/sysadmin-auth.js';
import User from '../models/schemas/user.js';
import AdminAuditLog from '../models/schemas/AdminAuditLog.js';

const router = Router();

// Render the impersonation page
router.get('/impersonation', requireSysAdmin, (req, res) => {
    res.render('sysadmin-impersonation', {
        title: 'User Impersonation',
        currentPage: 'sysadmin-impersonation',
        user: req.user,
        isImpersonating: !!req.session.originalAdmin 
    });
});

// Start user impersonation
router.post('/impersonate', requireSysAdmin, async (req, res) => {
    const { userId } = req.body;
    try {
        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return res.status(404).json({ error: 'Target user not found' });
        }

        // Store original admin user in session if not already impersonating
        if (!req.session.originalAdmin) {
            req.session.originalAdmin = req.user;
        }

        const adminUser = req.session.originalAdmin;

        // Log in as the target user
        req.login(targetUser, async (err) => {
            if (err) {
                return res.status(500).json({ error: 'Error switching user session' });
            }

            // Log the action
            await AdminAuditLog.create({
                adminUser: adminUser._id,
                action: 'IMPERSONATE_USER',
                targetUser: targetUser._id,
                description: `Sysadmin ${adminUser.email} started impersonating user ${targetUser.email}`
            });

            return res.json({ success: true, message: `Now impersonating ${targetUser.name}` });
        });
    } catch (error) {
        res.status(500).json({ error: 'Error impersonating user' });
    }
});

// Revert user impersonation
router.get('/revert-impersonation', async (req, res) => {
    try {
        if (req.session.originalAdmin) {
            const adminUser = req.session.originalAdmin;
            const impersonatedUser = req.user; // User being impersonated

            // Log back in as the original admin
            req.login(adminUser, async (err) => {
                if (err) {
                    // Even if login fails, try to clean up session
                    delete req.session.originalAdmin;
                    return res.status(500).send('Error reverting impersonation. Please log out and log back in.');
                }

                // Clean up the session
                delete req.session.originalAdmin;

                // Log the action
                await AdminAuditLog.create({
                    adminUser: adminUser._id,
                    action: 'REVERT_IMPERSONATION',
                    targetUser: impersonatedUser._id,
                    description: `Sysadmin reverted impersonation from ${impersonatedUser.email}`
                });

                res.redirect('/sysadmin/impersonation');
            });
        } else {
            res.redirect('/sysadmin');
        }
    } catch (error) {
        res.status(500).send('Error reverting impersonation.');
    }
});

export default router;

