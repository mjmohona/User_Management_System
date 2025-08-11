const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');
const userController = require('../controllers/userController');

router.get('/me', auth, userController.getProfile);
router.patch('/me', auth, userController.updateProfile);

// Admin routes
router.get('/', auth, role(['admin']), userController.listUsers);
router.patch('/:userId/roles', auth, role(['admin']), userController.updateUserRoles);
router.get('/activity/logs', auth, role(['admin']), userController.getActivityLogs);

module.exports = router;
