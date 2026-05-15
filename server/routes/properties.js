const express = require('express');
const { auth, ownerOnly } = require('../middleware/auth');
const Property = require('../models/Property');
const Review = require('../models/Review');

const router = express.Router();

// Get all properties with filters
router.get('/', async (req, res) => {
  try {
    const {
      search, area, city, state, propertyType, roomType,
      minRental, maxRental, furnishing, minRating,
      smokingAllowed, petsAllowed, page = 1, limit = 12
    } = req.query;

    const filter = { isActive: true, status: 'available' };

    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { 'location.address': new RegExp(search, 'i') },
        { 'location.area': new RegExp(search, 'i') },
        { 'location.city': new RegExp(search, 'i') }
      ];
    }
    if (area) filter['location.area'] = new RegExp(area, 'i');
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (state) filter['location.state'] = new RegExp(state, 'i');
    if (propertyType) filter.propertyType = propertyType;
    if (roomType) filter.roomType = roomType;
    if (furnishing) filter.furnishing = furnishing;
    if (minRental || maxRental) {
      filter.rental = {};
      if (minRental) filter.rental.$gte = parseFloat(minRental);
      if (maxRental) filter.rental.$lte = parseFloat(maxRental);
    }
    if (minRating) filter.averageRating = { $gte: parseFloat(minRating) };
    if (smokingAllowed === 'true') filter.smokingAllowed = true;
    if (petsAllowed === 'true') filter.petsAllowed = true;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [properties, total] = await Promise.all([
      Property.find(filter)
        .populate('owner', 'name avatar averageRating totalReviews ownerProfile')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Property.countDocuments(filter)
    ]);

    res.json({ properties, total, pages: Math.ceil(total / limit), currentPage: parseInt(page) });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Search autocomplete
router.get('/search/autocomplete', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) return res.json({ areas: [], properties: [] });

    const [areas, properties] = await Promise.all([
      Property.distinct('location.area', { 
        'location.area': new RegExp(q, 'i'), isActive: true 
      }),
      Property.find({ 
        $or: [
          { title: new RegExp(q, 'i') },
          { 'location.address': new RegExp(q, 'i') }
        ],
        isActive: true
      }).select('title location.area location.city photos rental propertyType').limit(5)
    ]);

    res.json({ areas: areas.slice(0, 5), properties });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single property
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('owner', 'name avatar averageRating totalReviews phone email ownerProfile bio');
    if (!property) return res.status(404).json({ message: 'Property not found' });

    // Increment views
    property.views += 1;
    await property.save();

    const reviews = await Review.find({ 
      targetProperty: property._id, 
      isVisible: true 
    }).populate('reviewer', 'name avatar').sort({ createdAt: -1 });

    res.json({ property, reviews });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create property (owner only)
router.post('/', auth, ownerOnly, async (req, res) => {
  try {
    const propertyData = { ...req.body, owner: req.user._id };
    const property = new Property(propertyData);
    await property.save();
    
    // Update owner stats
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { $inc: { 'ownerProfile.totalProperties': 1 } });
    
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update property
router.put('/:id', auth, ownerOnly, async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, owner: req.user._id });
    if (!property) return res.status(404).json({ message: 'Property not found or unauthorized' });

    Object.assign(property, req.body);
    property.updatedAt = new Date();
    await property.save();
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete property
router.delete('/:id', auth, ownerOnly, async (req, res) => {
  try {
    const property = await Property.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!property) return res.status(404).json({ message: 'Property not found or unauthorized' });
    res.json({ message: 'Property deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get owner's properties
router.get('/owner/my-listings', auth, ownerOnly, async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id })
      .sort({ createdAt: -1 });
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
