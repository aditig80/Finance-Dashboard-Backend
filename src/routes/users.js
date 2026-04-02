const router = require('express').Router();
const auth = require('../middleware/auth');
const role = require('../middleware/roleCheck');
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getMyProfile
} = require('../controllers/userController');

// Any logged in user can see their own profile
router.get('/me', auth, getMyProfile);

// Admin only routes
router.get('/',        auth, role('admin'), getAllUsers);
router.get('/:id',     auth, role('admin'), getUserById);
router.put('/:id',     auth, role('admin'), updateUser);
router.delete('/:id',  auth, role('admin'), deleteUser);

module.exports = router;