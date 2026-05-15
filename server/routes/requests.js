const express = require('express');
const { auth, ownerOnly, tenantOnly } = require('../middleware/auth');
const RentalRequest = require('../models/RentalRequest');
const Property = require('../models/Property');
const router = express.Router();

function generateRoomId() {
  return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Create rental request (tenant)
router.post('/', auth, tenantOnly, async (req, res) => {
  try {
    const { propertyId, message, moveInDate, rentalPeriod, occupants } = req.body;
    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    const existing = await RentalRequest.findOne({
      tenant: req.user._id, property: propertyId, status: { $in: ['pending', 'accepted'] }
    });
    if (existing) return res.status(400).json({ message: 'You already have an active request for this property' });

    const request = new RentalRequest({
      tenant: req.user._id,
      owner: property.owner,
      property: propertyId,
      message, moveInDate, rentalPeriod, occupants
    });
    await request.save();

    const populated = await request.populate([
      { path: 'tenant', select: 'name avatar averageRating totalReviews tenantProfile' },
      { path: 'property', select: 'title rental location photos propertyType' }
    ]);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get requests for owner
router.get('/owner', auth, ownerOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { owner: req.user._id };
    if (status) filter.status = status;

    const requests = await RentalRequest.find(filter)
      .populate('tenant', 'name avatar averageRating totalReviews tenantProfile phone email')
      .populate('property', 'title rental location photos propertyType')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get requests for tenant
router.get('/tenant', auth, tenantOnly, async (req, res) => {
  try {
    const requests = await RentalRequest.find({ tenant: req.user._id })
      .populate('owner', 'name avatar averageRating totalReviews')
      .populate('property', 'title rental location photos propertyType')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Accept / reject request (owner)
router.put('/:id/respond', auth, ownerOnly, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const request = await RentalRequest.findOne({ _id: req.params.id, owner: req.user._id });
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'pending') return res.status(400).json({ message: 'Request already responded to' });

    request.status = status;
    request.respondedAt = new Date();
    if (status === 'accepted') {
      request.chatRoomId = generateRoomId();
    }
    await request.save();

    const populated = await request.populate([
      { path: 'tenant', select: 'name avatar averageRating totalReviews tenantProfile' },
      { path: 'property', select: 'title rental location photos propertyType' }
    ]);
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Mark as completed
router.put('/:id/complete', auth, async (req, res) => {
  try {
    const request = await RentalRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'accepted') return res.status(400).json({ message: 'Only accepted requests can be completed' });

    request.status = 'completed';
    request.completedAt = new Date();
    await request.save();
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
