const express = require('express');
const router = express.Router();

console.log('🔍 Loading auth routes...');

// Import controllers with debug
let registerUser, loginUser, getProfile;
try {
  const authController = require('../controllers/authController');
  registerUser = authController.registerUser;
  loginUser = authController.loginUser;
  getProfile = authController.getProfile;
  console.log('✅ Auth controllers loaded successfully');
  console.log('   - registerUser:', typeof registerUser);
  console.log('   - loginUser:', typeof loginUser);
  console.log('   - getProfile:', typeof getProfile);
} catch (err) {
  console.error('❌ Failed to load authController:', err.message);
}

// Import middleware with debug
let protect;
try {
  const authMiddleware = require('../middleware/authMiddleware');
  protect = authMiddleware.protect;
  console.log('✅ Auth middleware loaded successfully');
  console.log('   - protect:', typeof protect);
} catch (err) {
  console.error('❌ Failed to load authMiddleware:', err.message);
}

// Check if everything is valid before defining routes
if (typeof registerUser !== 'function') {
  console.error('❌ registerUser is not a function!');
}
if (typeof loginUser !== 'function') {
  console.error('❌ loginUser is not a function!');
}
if (typeof getProfile !== 'function') {
  console.error('❌ getProfile is not a function!');
}
if (typeof protect !== 'function') {
  console.error('❌ protect is not a function!');
}

// Define routes only if handlers are valid
if (typeof registerUser === 'function') {
  router.post('/register', registerUser);
} else {
  console.error('⚠️ Skipping /register route - handler missing');
}

if (typeof loginUser === 'function') {
  router.post('/login', loginUser);
} else {
  console.error('⚠️ Skipping /login route - handler missing');
}

if (typeof getProfile === 'function' && typeof protect === 'function') {
  router.get('/profile', protect, getProfile);
} else {
  console.error('⚠️ Skipping /profile route - handler or middleware missing');
}

console.log('✅ Auth routes configured');

module.exports = router;