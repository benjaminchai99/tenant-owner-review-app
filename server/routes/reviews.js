const express = require('express');
const { auth } = require('../middleware/auth');
const Review = require('../models/Review');
const Property = require('../models/Property');
const User = require('../models/User');

const router = express.Router();

// Helper to recalculate ratings
async function updateRatings(targetType, targetProperty, targetUser) {
  if (targetType === 'property' && targetProperty) {
    const reviews = await Review.find({ targetProperty, isVisible: true });
    const avg = reviews.length ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length : 0;
    await Property.findByIdAndUpdate(targetProperty, { averageRating: Math.round(avg * 10) / 10, totalReviews: reviews.length });
  }
  if (targetUser) {
    const reviews = await Review.find({ targetUser, isVisible: true });
    const avg = reviews.length ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length : 0;
    await User.findByIdAndUpdate(targetUser, { averageRating: Math.round(avg * 10) / 10, totalReviews: reviews.length });
  }
}

// Create review
router.post('/', auth, async (req, res) => {
  try {
    const { targetType, targetProperty, targetUser, overallRating, title, content, propertyRatings, tenantRatings, stayPeriod, rentalRequest } = req.body;

    if (targetType === 'property' && !targetProperty) return res.status(400).json({ message: 'Property ID required' });
    if ((targetType === 'tenant' || targetType === 'owner') && !targetUser) return res.status(400).json({ message: 'User ID required' });

    const review = new Review({
      reviewer: req.user._id,
      reviewerRole: req.user.role,
      targetType, targetProperty, targetUser,
      overallRating, title, content,
      propertyRatings, tenantRatings, stayPeriod, rentalRequest
    });

    await review.save();
    await updateRatings(targetType, targetProperty, targetUser);

    if (rentalRequest) {
      const RentalRequest = require('../models/RentalRequest');
      const field = req.user.role === 'tenant' ? 'tenantReviewWritten' : 'ownerReviewWritten';
      await RentalRequest.findByIdAndUpdate(rentalRequest, { [field]: true });
    }

    const populated = await review.populate('reviewer', 'name avatar role');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get reviews for a property
router.get('/property/:propertyId', async (req, res) => {
  try {
    const reviews = await Review.find({ targetProperty: req.params.propertyId, isVisible: true })
      .populate('reviewer', 'name avatar').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get reviews for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const reviews = await Review.find({ targetUser: req.params.userId, isVisible: true })
      .populate('reviewer', 'name avatar role').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add response to review
router.post('/:id/respond', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    review.response = { content: req.body.content, respondedAt: new Date() };
    await review.save();
    res.json(review);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Vote helpful
router.post('/:id/helpful', auth, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    const idx = review.helpfulVotes.indexOf(req.user._id);
    if (idx === -1) review.helpfulVotes.push(req.user._id);
    else review.helpfulVotes.splice(idx, 1);
    await review.save();
    res.json({ helpfulCount: review.helpfulVotes.length });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
