const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reviewerRole: { type: String, enum: ['tenant', 'owner'], required: true },
  
  // Review target
  targetType: { type: String, enum: ['property', 'tenant', 'owner'], required: true },
  targetProperty: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  targetUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Rental context
  rentalRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'RentalRequest' },
  stayPeriod: {
    from: { type: Date },
    to: { type: Date }
  },
  
  // Ratings
  overallRating: { type: Number, required: true, min: 1, max: 5 },
  
  // For property reviews by tenants
  propertyRatings: {
    cleanliness: { type: Number, min: 1, max: 5 },
    maintenance: { type: Number, min: 1, max: 5 },
    valueForMoney: { type: Number, min: 1, max: 5 },
    location: { type: Number, min: 1, max: 5 },
    ownerResponsiveness: { type: Number, min: 1, max: 5 }
  },
  
  // For tenant reviews by owners
  tenantRatings: {
    cleanliness: { type: Number, min: 1, max: 5 },
    rentPayment: { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    propertyRespect: { type: Number, min: 1, max: 5 },
    wouldRentAgain: { type: Boolean }
  },
  
  title: { type: String, required: true },
  content: { type: String, required: true, minlength: 20 },
  
  // Media
  photos: [{ url: String, publicId: String }],
  
  // Moderation
  isVerified: { type: Boolean, default: false }, // verified stay
  isReported: { type: Boolean, default: false },
  reportReason: { type: String },
  isVisible: { type: Boolean, default: true },
  
  // Response from reviewed party
  response: {
    content: { type: String },
    respondedAt: { type: Date }
  },
  
  helpfulVotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Review', reviewSchema);
