const router = require('express').Router();
const { protect, admin } = require('../middleware/auth');
const { getAdminDashboard, getPendingSellers, approveSeller } = require('../controllers/index');
router.use(protect, admin);
router.get('/dashboard', getAdminDashboard);
router.get('/sellers/pending', getPendingSellers);
router.put('/sellers/:id/approve', approveSeller);
module.exports = router;
