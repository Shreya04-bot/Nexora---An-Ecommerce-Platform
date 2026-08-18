// userRoutes.js
const express = require('express');
const { protect, admin } = require('../middleware/auth');
const { updateProfile, getAllUsers, toggleUserStatus } = require('../controllers/index');
const r = express.Router();
r.put('/profile', protect, updateProfile);
r.get('/', protect, admin, getAllUsers);
r.put('/:id/toggle', protect, admin, toggleUserStatus);
module.exports = r;
