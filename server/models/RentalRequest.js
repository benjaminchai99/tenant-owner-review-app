const mongoose = require('mongoose');

const rentalRequestSchema = new mongoose.Schema({
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
    default: 'pending'
  },
  
  message: { type: String },
  moveInDate: { type: Date },
  rentalPeriod: { type: String },
  occupants: { type: Number, default: 1 },
  
  // Chat room ID (created when accepted)
  chatRoomId: { type: String },
  
  // Timestamps
  respondedAt: { type: Date },
  completedAt: { type: Date },
  
  // Reviews written after completion
  tenantReviewWritten: { type: Boolean, default: false },
  ownerReviewWritten: { type: Boolean, default: false },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('RentalRequest', rentalRequestSchema);
