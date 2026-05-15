// server/seed.js
// Run: node seed.js
// Seeds the database with sample data for development
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Property = require('./models/Property');
const Review = require('./models/Review');
const RentalRequest = require('./models/RentalRequest');

const MONGO_URI = process.env.MONGODB_URI;

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany({});
  await Property.deleteMany({});
  await Review.deleteMany({});
  await RentalRequest.deleteMany({});
  console.log('Cleared existing data');

  const hashedPw = await bcrypt.hash('password123', 12);

  // Create owners
  const owners = await User.insertMany([
    {
      email: 'owner1@test.com', password: hashedPw, role: 'owner', name: 'Ahmad bin Ibrahim',
      phone: '012-3456789', bio: 'Property owner with 5+ years experience in KL.',
      ownerProfile: { companyName: 'Ahmad Properties', totalProperties: 3, yearsExperience: 5 },
      averageRating: 4.5, totalReviews: 12
    },
    {
      email: 'owner2@test.com', password: hashedPw, role: 'owner', name: 'Tan Wei Ming',
      phone: '016-7891234', bio: 'Managing multiple condos in PJ and KL areas.',
      ownerProfile: { companyName: 'WM Realty', totalProperties: 5, yearsExperience: 8 },
      averageRating: 4.2, totalReviews: 8
    },
    {
      email: 'owner3@test.com', password: hashedPw, role: 'owner', name: 'Priya Devi',
      phone: '019-5678901', bio: 'Friendly landlord, focused on Mont Kiara properties.',
      ownerProfile: { totalProperties: 2, yearsExperience: 3 },
      averageRating: 4.8, totalReviews: 6
    }
  ]);

  // Create tenants
  const tenants = await User.insertMany([
    {
      email: 'tenant1@test.com', password: hashedPw, role: 'tenant', name: 'Sarah Lim',
      phone: '011-22334455', bio: 'Working professional looking for a quiet place.',
      tenantProfile: {
        gender: 'Female', age: 27, race: 'Chinese', occupation: 'Software Engineer',
        employmentType: 'Employed', monthlyIncome: 6000, budget: 1500,
        preferredLocation: ['KLCC', 'Bangsar', 'Mont Kiara'], rentalPeriod: '1-2 years',
        smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian'
      },
      averageRating: 4.7, totalReviews: 3
    },
    {
      email: 'tenant2@test.com', password: hashedPw, role: 'tenant', name: 'Muhammad Izzat',
      phone: '012-9876543',
      tenantProfile: {
        gender: 'Male', age: 24, race: 'Malay', occupation: 'Accountant',
        employmentType: 'Employed', monthlyIncome: 4500, budget: 1000,
        preferredLocation: ['Cheras', 'Puchong'], rentalPeriod: '6-12 months',
        smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian'
      },
      averageRating: 4.3, totalReviews: 2
    },
    {
      email: 'tenant3@test.com', password: hashedPw, role: 'tenant', name: 'Raj Kumar',
      phone: '017-1112233',
      tenantProfile: {
        gender: 'Male', age: 30, race: 'Indian', occupation: 'Marketing Manager',
        employmentType: 'Employed', monthlyIncome: 7000, budget: 2000,
        preferredLocation: ['Bangsar South', 'KL Sentral'], rentalPeriod: '1-2 years',
        smokingStatus: false, petOwner: true, numOccupants: 2, nationality: 'Malaysian'
      },
      averageRating: 3.8, totalReviews: 4
    }
  ]);

  // Create properties
  const properties = await Property.insertMany([
    {
      owner: owners[0]._id,
      title: 'Cozy Master Room at Sunway Velocity',
      description: 'Fully furnished master room with attached bathroom. Walking distance to MRT. Located in the vibrant Sunway Velocity area with easy access to shopping and dining.',
      propertyType: 'Condominium', roomType: 'Master Room',
      location: { address: 'Sunway Velocity, Jalan Peel', area: 'Cheras', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '55100', nearbyMRT: ['Cochrane MRT'], nearbyLRT: [], landmarks: ['Sunway Velocity Mall', 'AEON Maluri'] },
      rental: 1200, deposit: 2400, utilitiesIncluded: false, utilitiesCost: 150,
      size: 350, bedrooms: 1, bathrooms: 1, floorLevel: 15, totalFloors: 35,
      furnishing: 'Fully Furnished', availableDate: new Date('2026-06-01'), minRentalPeriod: '6 months',
      facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Study Table', 'Wardrobe'],
      utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false,
      cookingAllowed: true, maxOccupants: 1, preferredGender: 'Any',
      photos: [{ url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', caption: 'Living area' }, { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800', caption: 'Bedroom' }],
      averageRating: 4.3, totalReviews: 5, views: 245
    },
    {
      owner: owners[0]._id,
      title: 'Studio Unit at EkoCheras',
      description: 'Modern studio unit with full kitchen. Directly connected to EkoCheras Mall via covered walkway. Perfect for young professionals.',
      propertyType: 'Serviced Apartment', roomType: 'Whole Unit',
      location: { address: 'EkoCheras, Jalan Cheras', area: 'Cheras', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '56000', nearbyMRT: ['Taman Mutiara MRT'], nearbyLRT: [], landmarks: ['EkoCheras Mall'] },
      rental: 1800, deposit: 3600, utilitiesIncluded: false, utilitiesCost: 200,
      size: 550, bedrooms: 1, bathrooms: 1, floorLevel: 22, totalFloors: 40,
      furnishing: 'Fully Furnished', availableDate: new Date('2026-06-15'), minRentalPeriod: '12 months',
      facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Microwave', 'TV', 'Study Table', 'Wardrobe', 'Kitchen Cabinet', 'Gas Stove'],
      utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false,
      cookingAllowed: true, maxOccupants: 2, preferredGender: 'Any',
      photos: [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', caption: 'Studio view' }, { url: 'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800', caption: 'Kitchen' }],
      averageRating: 4.6, totalReviews: 3, views: 189
    },
    {
      owner: owners[1]._id,
      title: 'Medium Room at Tropicana Gardens',
      description: 'Clean medium room in a shared unit. Very well maintained. Next to MRT station for easy commute. Quiet neighbourhood.',
      propertyType: 'Condominium', roomType: 'Medium Room',
      location: { address: 'Tropicana Gardens, Persiaran Surian', area: 'Kota Damansara', city: 'Petaling Jaya', state: 'Selangor', postcode: '47810', nearbyMRT: ['Surian MRT'], nearbyLRT: [], landmarks: ['Tropicana Gardens Mall', 'Giant Kota Damansara'] },
      rental: 900, deposit: 1800, utilitiesIncluded: true, utilitiesCost: 0,
      size: 250, bedrooms: 1, bathrooms: 1, floorLevel: 8, totalFloors: 28,
      furnishing: 'Fully Furnished', availableDate: new Date('2026-05-20'), minRentalPeriod: '6 months',
      facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'Wifi', 'Air Conditioning', 'Water Heater', 'Wardrobe', 'Study Table'],
      utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'],
      smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Female',
      photos: [{ url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', caption: 'Room' }, { url: 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800', caption: 'Common area' }],
      averageRating: 4.1, totalReviews: 7, views: 312
    },
    {
      owner: owners[1]._id,
      title: 'Luxury 2-Bedroom at Marc Residences KLCC',
      description: 'Premium 2-bedroom unit with stunning KLCC view. Top-notch facilities and security. Walking distance to Pavilion KL and Suria KLCC.',
      propertyType: 'Condominium', roomType: 'Whole Unit',
      location: { address: 'Marc Residences, Jalan Sultan Ismail', area: 'KLCC', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '50250', nearbyMRT: ['Bukit Bintang MRT'], nearbyLRT: ['KLCC LRT'], landmarks: ['Petronas Twin Towers', 'Pavilion KL', 'KLCC Park'] },
      rental: 4500, deposit: 9000, utilitiesIncluded: false, utilitiesCost: 400,
      size: 1100, bedrooms: 2, bathrooms: 2, floorLevel: 35, totalFloors: 50,
      furnishing: 'Fully Furnished', availableDate: new Date('2026-07-01'), minRentalPeriod: '12 months',
      facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Playground', 'BBQ Area', 'Function Hall', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Microwave', 'TV', 'Study Table', 'Wardrobe', 'Kitchen Cabinet', 'Gas Stove', 'Balcony'],
      utilitiesProvided: [], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: true,
      cookingAllowed: true, maxOccupants: 4, preferredGender: 'Any',
      photos: [{ url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800', caption: 'Living room' }, { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800', caption: 'View' }],
      averageRating: 4.9, totalReviews: 2, views: 567
    },
    {
      owner: owners[2]._id,
      title: 'Single Room at Arcoris Mont Kiara',
      description: 'Affordable single room in premium Mont Kiara location. Fully furnished with AC and high-speed WiFi. Near Plaza Mont Kiara and Publika.',
      propertyType: 'Condominium', roomType: 'Single Room',
      location: { address: 'Arcoris, Jalan Kiara', area: 'Mont Kiara', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '50480', nearbyMRT: [], nearbyLRT: [], landmarks: ['Plaza Mont Kiara', 'Publika', '1Mont Kiara Mall'] },
      rental: 800, deposit: 1600, utilitiesIncluded: true, utilitiesCost: 0,
      size: 180, bedrooms: 1, bathrooms: 1, floorLevel: 12, totalFloors: 25,
      furnishing: 'Fully Furnished', availableDate: new Date('2026-05-25'), minRentalPeriod: '3 months',
      facilities: ['Swimming Pool', 'Gym', 'Security Guard', 'Wifi', 'Air Conditioning', 'Water Heater', 'Study Table', 'Wardrobe'],
      utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'],
      smokingAllowed: false, petsAllowed: false, cookingAllowed: false, maxOccupants: 1, preferredGender: 'Any',
      photos: [{ url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800', caption: 'Room' }, { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800', caption: 'Pool area' }],
      averageRating: 4.5, totalReviews: 4, views: 198
    },
    {
      owner: owners[2]._id,
      title: 'Master Room at Verve Suites Mont Kiara',
      description: 'Spacious master room with private bathroom and walk-in closet. Modern finishings. Great pool and gym facilities.',
      propertyType: 'Serviced Apartment', roomType: 'Master Room',
      location: { address: 'Verve Suites, Jalan Kiara 3', area: 'Mont Kiara', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '50480', nearbyMRT: [], nearbyLRT: [], landmarks: ['Publika', 'Plaza Mont Kiara'] },
      rental: 1500, deposit: 3000, utilitiesIncluded: false, utilitiesCost: 200,
      size: 400, bedrooms: 1, bathrooms: 1, floorLevel: 18, totalFloors: 30,
      furnishing: 'Fully Furnished', availableDate: new Date('2026-06-10'), minRentalPeriod: '6 months',
      facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Study Table', 'Wardrobe', 'Balcony'],
      utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false,
      cookingAllowed: true, maxOccupants: 2, preferredGender: 'Any',
      photos: [{ url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800', caption: 'Master bedroom' }, { url: 'https://images.unsplash.com/photo-1600573472556-e636c2acda9e?w=800', caption: 'Bathroom' }],
      averageRating: 4.7, totalReviews: 3, views: 156
    }
  ]);

  // Create reviews for properties
  await Review.insertMany([
    {
      reviewer: tenants[0]._id, reviewerRole: 'tenant', targetType: 'property',
      targetProperty: properties[0]._id, targetUser: owners[0]._id,
      overallRating: 4, title: 'Good location, decent room',
      content: 'The room is well maintained and the location is fantastic. Very close to MRT station and the mall. The owner is responsive and helpful. Only downside is the WiFi can be slow sometimes during peak hours.',
      propertyRatings: { cleanliness: 4, maintenance: 4, valueForMoney: 4, location: 5, ownerResponsiveness: 4 },
      stayPeriod: { from: new Date('2025-01-01'), to: new Date('2025-12-31') },
      isVerified: true, createdAt: new Date('2026-01-15')
    },
    {
      reviewer: tenants[1]._id, reviewerRole: 'tenant', targetType: 'property',
      targetProperty: properties[0]._id, targetUser: owners[0]._id,
      overallRating: 5, title: 'Excellent stay!',
      content: 'One of the best rooms I have stayed in. Very clean, well furnished, and the facilities are great. The swimming pool is amazing and the gym is well equipped. Would definitely recommend to anyone looking for a room in Cheras.',
      propertyRatings: { cleanliness: 5, maintenance: 5, valueForMoney: 5, location: 5, ownerResponsiveness: 5 },
      stayPeriod: { from: new Date('2025-06-01'), to: new Date('2026-05-31') },
      isVerified: true, createdAt: new Date('2026-03-20')
    },
    {
      reviewer: tenants[2]._id, reviewerRole: 'tenant', targetType: 'property',
      targetProperty: properties[2]._id, targetUser: owners[1]._id,
      overallRating: 4, title: 'Great value for money',
      content: 'Utilities included in the rent makes this a great deal. The room is comfortable and the location next to MRT is very convenient. Common areas are kept clean. The only issue is parking can be tight during weekends.',
      propertyRatings: { cleanliness: 4, maintenance: 4, valueForMoney: 5, location: 5, ownerResponsiveness: 3 },
      stayPeriod: { from: new Date('2025-03-01'), to: new Date('2026-02-28') },
      isVerified: true, createdAt: new Date('2026-02-10')
    },
    // Reviews for tenants (by owners)
    {
      reviewer: owners[0]._id, reviewerRole: 'owner', targetType: 'tenant',
      targetUser: tenants[0]._id,
      overallRating: 5, title: 'Model tenant',
      content: 'Sarah is an excellent tenant. Always pays rent on time, keeps the room very clean, and is very respectful. Great communication throughout the tenancy. Would happily rent to her again.',
      tenantRatings: { cleanliness: 5, rentPayment: 5, communication: 5, propertyRespect: 5, wouldRentAgain: true },
      createdAt: new Date('2026-01-20')
    },
    {
      reviewer: owners[1]._id, reviewerRole: 'owner', targetType: 'tenant',
      targetUser: tenants[1]._id,
      overallRating: 4, title: 'Good tenant overall',
      content: 'Muhammad is a reliable tenant. Pays rent consistently and maintains the property well. Sometimes a bit late with utility payments but always communicates about it. Would recommend.',
      tenantRatings: { cleanliness: 4, rentPayment: 3, communication: 4, propertyRespect: 5, wouldRentAgain: true },
      createdAt: new Date('2026-02-15')
    }
  ]);

  console.log('✅ Seed data created:');
  console.log(`   ${owners.length} owners`);
  console.log(`   ${tenants.length} tenants`);
  console.log(`   ${properties.length} properties`);
  console.log('   5 reviews');
  console.log('\nTest accounts:');
  console.log('   Owner: owner1@test.com / password123');
  console.log('   Tenant: tenant1@test.com / password123');

  await mongoose.disconnect();
  console.log('Done!');
};

seed().catch(err => { console.error(err); process.exit(1); });
