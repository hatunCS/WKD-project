// NEW - SysAdmin authentication middleware
const requireSysAdmin = (req, res, next) => {
  if (!req.user || !req.user.sysAdmin) {
    return res.status(403).render('403', {
      title: '403 - Access Denied',
      currentPage: '403',
      user: req.user,
      message: 'Access denied. SysAdmin privileges required.'
    });
  }
  next();
};

export default requireSysAdmin;
