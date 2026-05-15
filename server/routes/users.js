const express = require('express');
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Review = require('../models/Review');

const router = express.Router();

// Get current user
router.get('/me', auth, async (req, res) => {
  res.json(req.user.toSafeObject ? req.user.toSafeObject() : req.user);
});

// Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, phone, bio, avatar, tenantProfile, ownerProfile } = req.body;
    const user = await User.findById(req.user._id);
    
    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (avatar) user.avatar = avatar;
    
    if (user.role === 'tenant' && tenantProfile) {
      user.tenantProfile = { ...user.tenantProfile.toObject?.() || {}, ...tenantProfile };
    }
    if (user.role === 'owner' && ownerProfile) {
      user.ownerProfile = { ...user.ownerProfile.toObject?.() || {}, ...ownerProfile };
    }
    
    user.updatedAt = new Date();
    await user.save();
    res.json(user.toSafeObject());
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get public profile (blurred for owners viewing tenants and vice versa)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -tenantProfile.icNumber');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    const reviews = await Review.find({ 
      targetUser: user._id, 
      isVisible: true 
    }).populate('reviewer', 'name avatar role').sort({ createdAt: -1 }).limit(10);
    
    res.json({ user, reviews });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Search tenants (owners only)
router.get('/search/tenants', auth, async (req, res) => {
  try {
    const { minRating, maxBudget, race, occupation } = req.query;
    const filter = { role: 'tenant' };
    if (minRating) filter.averageRating = { $gte: parseFloat(minRating) };
    if (maxBudget) filter['tenantProfile.budget'] = { $lte: parseFloat(maxBudget) };
    if (race) filter['tenantProfile.race'] = race;
    if (occupation) filter['tenantProfile.occupation'] = new RegExp(occupation, 'i');
    
    const tenants = await User.find(filter).select('-password -tenantProfile.icNumber').limit(20);
    res.json(tenants);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
