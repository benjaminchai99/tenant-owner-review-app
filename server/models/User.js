const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['tenant', 'owner'], required: true },
  
  // Common fields
  name: { type: String, required: true },
  phone: { type: String },
  avatar: { type: String, default: '' },
  bio: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  
  // Tenant-specific fields
  tenantProfile: {
    gender: { type: String, enum: ['Male', 'Female', 'Prefer not to say', ''] },
    age: { type: Number, min: 18, max: 100 },
    race: { type: String, enum: ['Malay', 'Chinese', 'Indian', 'Bumiputera', 'Others', ''] },
    occupation: { type: String },
    employmentType: { type: String, enum: ['Employed', 'Self-employed', 'Self-Employed', 'Student', 'Freelance', 'Unemployed', ''] },
    monthlyIncome: { type: Number },
    budget: { type: Number },
    preferredLocation: [{ type: String }],
    rentalPeriod: { type: String, enum: ['Short-term (< 6 months)', '3-6 months', '6-12 months', '1-2 years', 'Long-term (> 2 years)', ''] },
    smokingStatus: { type: Boolean, default: false },
    petOwner: { type: Boolean, default: false },
    numOccupants: { type: Number, default: 1 },
    nationality: { type: String },
    icNumber: { type: String }, // blurred for privacy
    emergencyContact: { name: String, phone: String, relationship: String }
  },
  
  // Owner-specific fields
  ownerProfile: {
    companyName: { type: String },
    totalProperties: { type: Number, default: 0 },
    yearsExperience: { type: Number },
    agentLicense: { type: String }
  },
  
  // Stats
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function() {
  const obj = this.toObject();
  delete obj.password;
  if (obj.tenantProfile) {
    delete obj.tenantProfile.icNumber;
  }
  return obj;
};

module.exports = mongoose.model('User', userSchema);
