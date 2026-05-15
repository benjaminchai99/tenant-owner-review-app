const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Basic Info
  title: { type: String, required: true },
  description: { type: String, required: true },
  propertyType: { 
    type: String, 
    enum: ['Condominium', 'Apartment', 'Terrace House', 'Semi-D', 'Bungalow', 'Studio', 'SOHO', 'Serviced Apartment', 'Room'],
    required: true 
  },
  roomType: {
    type: String,
    enum: ['Single Room', 'Master Room', 'Medium Room', 'Whole Unit', '']
  },
  
  // Location
  location: {
    address: { type: String, required: true },
    area: { type: String, required: true }, // e.g. Cheras, Petaling Jaya
    city: { type: String, required: true }, // e.g. Kuala Lumpur
    state: { type: String, required: true },
    postcode: { type: String },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    },
    nearbyMRT: [{ type: String }],
    nearbyLRT: [{ type: String }],
    landmarks: [{ type: String }]
  },
  
  // Pricing
  rental: { type: Number, required: true },
  deposit: { type: Number },
  utilitiesIncluded: { type: Boolean, default: false },
  utilitiesCost: { type: Number, default: 0 },
  
  // Details
  size: { type: Number }, // sq ft
  bedrooms: { type: Number },
  bathrooms: { type: Number },
  floorLevel: { type: Number },
  totalFloors: { type: Number },
  furnishing: { type: String, enum: ['Fully Furnished', 'Partially Furnished', 'Unfurnished'] },
  
  // Availability
  availableDate: { type: Date },
  minRentalPeriod: { type: String },
  status: { type: String, enum: ['available', 'occupied', 'pending', 'unavailable'], default: 'available' },
  
  // Facilities & Utilities
  facilities: [{
    type: String,
    enum: [
      'Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV',
      'Playground', 'BBQ Area', 'Function Hall', 'Laundry', 'Mini Mart',
      'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine',
      'Refrigerator', 'Microwave', 'TV', 'Study Table', 'Wardrobe',
      'Kitchen Cabinet', 'Gas Stove', 'Balcony', 'Garden'
    ]
  }],
  utilitiesProvided: [{
    type: String,
    enum: ['Electricity', 'Water', 'WiFi', 'Gas', 'Astro', 'Netflix']
  }],
  
  // Rules
  allowedTenants: [{
    type: String,
    enum: ['Malay', 'Chinese', 'Indian', 'Bumiputera', 'Any Race']
  }],
  smokingAllowed: { type: Boolean, default: false },
  petsAllowed: { type: Boolean, default: false },
  cookingAllowed: { type: Boolean, default: true },
  maxOccupants: { type: Number, default: 1 },
  preferredGender: { type: String, enum: ['Male', 'Female', 'Any', ''] },
  
  // Photos
  photos: [{ 
    url: { type: String },
    publicId: { type: String },
    caption: { type: String }
  }],
  
  // Stats
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

propertySchema.index({ 'location.area': 'text', 'location.city': 'text', title: 'text', 'location.address': 'text' });

module.exports = mongoose.model('Property', propertySchema);
