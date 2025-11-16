import { Router } from 'express';
import requireSysAdmin from '../middleware/sysadmin-auth.js';

// Import individual sysadmin routers
import dashboardRouter from './sysadmin-dashboard.js';
import usersRouter from './sysadmin-users.js';
import exportRouter from './sysadmin-export.js';
import auditRouter from './sysadmin-audit.js';
import householdsRouter from './sysadmin-households.js';
import impersonationRouter from './sysadmin-impersonation.js';

const router = Router();

// Apply SysAdmin middleware to all routes in this file
router.use(requireSysAdmin);

// Register individual routers
router.use('/', dashboardRouter);
router.use('/', usersRouter);
router.use('/', exportRouter);
router.use('/', auditRouter);
router.use('/', householdsRouter);
router.use('/', impersonationRouter);

export default router;
