require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Property = require('./models/Property');
const Review = require('./models/Review');
const RentalRequest = require('./models/RentalRequest');
const Message = require('./models/Message');

// Random helpers
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

const PROPERTY_REVIEW_TITLES = [
  'Great location, highly recommend!', 'Excellent value for money', 'Very clean and well-maintained',
  'Perfect for working professionals', 'Convenient and comfortable', 'Responsive landlord, nice place',
  'Good facilities, strategic location', 'Cozy and peaceful environment', 'Modern and well-furnished',
  'Best rental experience I have had', 'Solid place, no complaints', 'Clean unit, fair pricing',
  'Amazing view and great facilities', 'Would recommend to friends', 'Decent place near transport',
  'Great MRT access, clean room', 'Value for money in this area', 'Safe and secure building',
  'Well-managed property', 'Comfortable stay throughout', 'Nice room, helpful owner',
  'Good location for city workers', 'Quiet neighbourhood, clean unit', 'Impressed with the facilities',
  'Pleasant stay, will rent again',
];

const PROPERTY_REVIEW_CONTENTS = [
  'The room is clean and exactly as described. The owner is very responsive and fixes issues quickly. Location is very convenient with MRT just minutes away. Would definitely recommend to anyone looking for a room in this area.',
  'Really happy with my stay here. The facilities are excellent — the gym and pool are well-maintained. Rent is reasonable for the location and quality. The owner is professional and easy to communicate with.',
  'Stayed here for over a year and had a great experience. The room is spacious and well-furnished. Building security is top-notch. Close to shopping mall which is very convenient for daily needs.',
  'The location is unbeatable — walking distance to MRT and surrounded by restaurants and cafes. The room itself is clean and comfortable. Owner responds quickly to any issues. Highly recommended.',
  'Very clean and well-maintained unit. The owner goes above and beyond to ensure tenant comfort. Internet speed is fast which is important for my work. Overall a very positive rental experience.',
  'Great value for money compared to other places in this area. The room is fully furnished with quality furniture. Building has 24-hour security. Would definitely rent again if I return to KL.',
  'The property matches the photos exactly. No surprise hidden costs. Utilities included makes budgeting easy. Owner is friendly and professional. The pool and gym are well-kept. Highly recommend.',
  'Comfortable and peaceful environment. Great for someone who works from home like me. Fast internet, quiet neighbours, and responsive management. Could not ask for more at this price point.',
  'One of the better rental experiences I have had in KL. The room is modern and clean. Owner is fair and transparent about all costs. Location near LRT is very convenient for daily commute.',
  'Excellent condition unit in a well-managed building. The owner keeps the property in great shape. Common areas are always clean. Security is reliable. Neighbours are mostly working professionals.',
  'Happy tenant here! The room is cozy and comfortable. Plenty of natural light. Good water pressure in the bathroom. Owner is approachable and understanding. Will extend my tenancy for sure.',
  'Fantastic location with great connectivity. The condo facilities are in excellent condition. Owner is very responsive via WhatsApp. Rent is competitive for the area. Recommended for city workers.',
  'Moved in 8 months ago and loving it. The room is well-maintained and the owner is proactive about upkeep. The area has good food options and is very safe. Transport links are excellent.',
  'The studio is modern and well-designed. Every appliance works perfectly. The building management is professional. Owner is easy to work with. Great place for young professionals.',
  'Clean, well-furnished room in a convenient location. Owner handled the tenancy agreement professionally. Deposit was returned promptly at end of lease. Overall a very positive experience.',
];

const NEGATIVE_REVIEW_CONTENTS = [
  'The room is okay but the maintenance could be better. Took a while for owner to fix the aircon. Location is good though and the price is fair for the area.',
  'Decent place overall but the WiFi is slow during peak hours. Owner is generally responsive but sometimes takes a day or two to reply. The facilities are starting to show age.',
  'Location is great but the unit needs some updating. Some appliances are old. Owner was slow to respond to maintenance requests. Expected better for the price.',
  'The room is clean but smaller than it looked in photos. Owner is okay but not very proactive. Building management could be improved. Parking is sometimes an issue.',
];

const TENANT_REVIEW_TITLES = [
  'Outstanding tenant, highly recommended', 'Reliable and responsible renter', 'Great tenant, no issues at all',
  'Would rent to again without hesitation', 'Professional and trustworthy tenant', 'One of my best tenants',
  'Clean, pays on time, easy to work with', 'Model tenant — 5 stars', 'Very responsible young professional',
  'Excellent communication and care', 'Good tenant overall', 'Decent renter, minor issues',
  'Recommended with some reservations', 'Okay tenant, paid on time', 'Average experience',
];

const TENANT_REVIEW_CONTENTS_POSITIVE = [
  'Pays rent on time every month without fail. Keeps the room immaculate. Communicates professionally and respectfully. One of the best tenants I have had in years of being a landlord. Would rent to again without hesitation.',
  'Excellent tenant. Very clean and tidy. Never had any complaints from neighbours. Always gave advance notice before bringing guests. Returned the unit in perfect condition. Highly recommended to any landlord.',
  'A pleasure to rent to. Professional, responsible, and caring of the property. Pays via bank transfer with receipt sent promptly. Handled minor maintenance requests through proper channels. Will miss this tenant.',
  'Top-tier tenant. The room was spotless when they left — actually cleaner than when they moved in. Paid rent consistently and early. Communicated any issues promptly. Zero problems throughout the tenancy.',
  'Very responsible tenant who treats the property as their own. Kept common areas clean, respectful of other housemates. Always responds to messages quickly. Would recommend to other landlords without reservation.',
  'One of the most reliable tenants I have had. Rent payment never late in 12 months. Reported a water leak early which prevented bigger damage. Professional and easy to work with throughout.',
];

const TENANT_REVIEW_CONTENTS_NEGATIVE = [
  'Rent was paid on time which I appreciate, but maintenance of the unit was below expectations. Had to remind multiple times about cleanliness. Would not rent to again unfortunately.',
  'Generally okay but had some issues with noise complaints from neighbours. Communication was sometimes slow. Rent was consistent which is the most important thing. Would consider with stricter house rules.',
  'Had a few challenges during the tenancy. Late on one rent payment. Bathroom maintenance was not up to standard. Would not say bad tenant but not the best either.',
];

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  await Promise.all([
    User.deleteMany({}), Property.deleteMany({}),
    Review.deleteMany({}), RentalRequest.deleteMany({}), Message.deleteMany({}),
  ]);
  console.log('🗑️  Cleared existing data');

  const hashedPw = await bcrypt.hash('password123', 12);

  // ── 10 OWNERS ─────────────────────────────────────────────────────────────
  const owners = await User.insertMany([
    { email: 'owner1@test.com', password: hashedPw, role: 'owner', name: 'Ahmad bin Ibrahim', phone: '012-3456789', bio: 'Experienced property owner with 7 years managing condos in Cheras and KLCC. Always responsive and professional.', ownerProfile: { companyName: 'Ahmad Properties Sdn Bhd', totalProperties: 4, yearsExperience: 7 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner2@test.com', password: hashedPw, role: 'owner', name: 'Tan Wei Ming', phone: '016-7891234', bio: 'Full-time property investor with units in PJ, Subang and KL. I believe in building long-term relationships with good tenants.', ownerProfile: { companyName: 'WM Realty', totalProperties: 6, yearsExperience: 9 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner3@test.com', password: hashedPw, role: 'owner', name: 'Priya Devi a/p Krishnan', phone: '019-5678901', bio: 'Property owner in Mont Kiara and Bangsar. Friendly and approachable — I treat my tenants like family.', ownerProfile: { totalProperties: 3, yearsExperience: 4 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner4@test.com', password: hashedPw, role: 'owner', name: 'Lim Chee Keong', phone: '011-28765432', bio: 'Managing serviced apartments in Cyberjaya and Putrajaya. Ideal for working professionals and students.', ownerProfile: { companyName: 'CK Property Management', totalProperties: 5, yearsExperience: 6 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner5@test.com', password: hashedPw, role: 'owner', name: 'Nurul Ain binti Rosli', phone: '017-3456789', bio: 'Property owner in Ampang and Wangsa Maju. Prefer female tenants. Clean and well-maintained units.', ownerProfile: { totalProperties: 2, yearsExperience: 3 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner6@test.com', password: hashedPw, role: 'owner', name: 'David Wong Kah Fatt', phone: '012-9988776', bio: 'Retired engineer turned property investor. Very hands-on with maintenance. Units in Puchong and Subang.', ownerProfile: { companyName: 'DW Properties', totalProperties: 4, yearsExperience: 5 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner7@test.com', password: hashedPw, role: 'owner', name: 'Mohd Faizal bin Aziz', phone: '013-7654321', bio: 'Property owner in Shah Alam and Setia Alam. Modern units with good facilities. Easy highway access.', ownerProfile: { totalProperties: 3, yearsExperience: 4 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner8@test.com', password: hashedPw, role: 'owner', name: 'Kavitha Subramaniam', phone: '016-2345678', bio: 'Managing luxury condos in KLCC and Bangsar South. Premium experience for discerning tenants.', ownerProfile: { companyName: 'KS Luxury Rentals', totalProperties: 3, yearsExperience: 8 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner9@test.com', password: hashedPw, role: 'owner', name: 'Jason Ng Boon Kiat', phone: '011-33445566', bio: 'Young property investor focusing on affordable rooms for fresh graduates in Kepong and Damansara.', ownerProfile: { totalProperties: 4, yearsExperience: 3 }, averageRating: 0, totalReviews: 0 },
    { email: 'owner10@test.com', password: hashedPw, role: 'owner', name: 'Zarina binti Othman', phone: '019-8765432', bio: 'Property owner in Bukit Jalil and Sri Petaling. Close to LRT. Prefer working professionals.', ownerProfile: { companyName: 'Zarina Real Estate', totalProperties: 3, yearsExperience: 5 }, averageRating: 0, totalReviews: 0 },
  ]);

  // ── 20 TENANTS ────────────────────────────────────────────────────────────
  const tenants = await User.insertMany([
    { email: 'tenant1@test.com', password: hashedPw, role: 'tenant', name: 'Sarah Lim Hui Ling', phone: '011-22334455', bio: 'Software engineer at a tech startup. Clean, quiet and responsible. No smoking, no pets.', tenantProfile: { gender: 'Female', age: 27, race: 'Chinese', occupation: 'Software Engineer', employmentType: 'Employed', monthlyIncome: 6500, budget: 1500, preferredLocation: ['KLCC', 'Bangsar', 'Mont Kiara'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant2@test.com', password: hashedPw, role: 'tenant', name: 'Muhammad Izzat bin Zulkifli', phone: '012-9876543', bio: 'Accountant at a Big 4 firm. Organised and tidy. Looking for affordable room near public transport.', tenantProfile: { gender: 'Male', age: 25, race: 'Malay', occupation: 'Accountant', employmentType: 'Employed', monthlyIncome: 4800, budget: 1000, preferredLocation: ['Cheras', 'Puchong'], rentalPeriod: '6-12 months', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant3@test.com', password: hashedPw, role: 'tenant', name: 'Raj Kumar a/l Suresh', phone: '017-1112233', bio: 'Marketing manager at MNC. Looking for comfortable unit for myself and wife.', tenantProfile: { gender: 'Male', age: 31, race: 'Indian', occupation: 'Marketing Manager', employmentType: 'Employed', monthlyIncome: 7500, budget: 2200, preferredLocation: ['Bangsar South', 'KL Sentral'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: true, numOccupants: 2, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant4@test.com', password: hashedPw, role: 'tenant', name: 'Wong Mei Ling', phone: '016-5544332', bio: 'Nurse at PPUM. Night shift worker, very quiet. Looking for safe room near city.', tenantProfile: { gender: 'Female', age: 29, race: 'Chinese', occupation: 'Nurse', employmentType: 'Employed', monthlyIncome: 4200, budget: 900, preferredLocation: ['Cheras', 'Kepong'], rentalPeriod: '6-12 months', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant5@test.com', password: hashedPw, role: 'tenant', name: 'Amirul Hakim bin Roslan', phone: '013-6677889', bio: 'Fresh graduate data analyst. First time renting. Budget-conscious but very responsible.', tenantProfile: { gender: 'Male', age: 23, race: 'Malay', occupation: 'Data Analyst', employmentType: 'Employed', monthlyIncome: 3500, budget: 800, preferredLocation: ['Cyberjaya', 'Puchong'], rentalPeriod: '6-12 months', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant6@test.com', password: hashedPw, role: 'tenant', name: 'Tan Siew Fong', phone: '011-99887766', bio: 'Primary school teacher. Very clean and responsible. Looking for a peaceful room.', tenantProfile: { gender: 'Female', age: 33, race: 'Chinese', occupation: 'Teacher', employmentType: 'Employed', monthlyIncome: 4000, budget: 900, preferredLocation: ['Kepong', 'Damansara'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant7@test.com', password: hashedPw, role: 'tenant', name: 'Vikram a/l Pillai', phone: '012-4455667', bio: 'IT consultant working remotely. Need fast internet and good workspace.', tenantProfile: { gender: 'Male', age: 35, race: 'Indian', occupation: 'IT Consultant', employmentType: 'Self-employed', monthlyIncome: 9000, budget: 2500, preferredLocation: ['Mont Kiara', 'Bangsar'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant8@test.com', password: hashedPw, role: 'tenant', name: 'Nurul Hidayah binti Hassan', phone: '019-3322110', bio: 'Civil servant in Putrajaya. Very responsible and clean tenant.', tenantProfile: { gender: 'Female', age: 28, race: 'Malay', occupation: 'Civil Servant', employmentType: 'Employed', monthlyIncome: 3800, budget: 800, preferredLocation: ['Cyberjaya', 'Putrajaya'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant9@test.com', password: hashedPw, role: 'tenant', name: 'Kevin Chong Wei Lun', phone: '016-8877665', bio: 'Finance executive. Neat and tidy. Pays rent promptly every month.', tenantProfile: { gender: 'Male', age: 30, race: 'Chinese', occupation: 'Finance Executive', employmentType: 'Employed', monthlyIncome: 6000, budget: 1800, preferredLocation: ['Bukit Jalil', 'Cheras'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant10@test.com', password: hashedPw, role: 'tenant', name: 'Siti Norzahara binti Kamal', phone: '013-5544321', bio: 'HR manager. Looking for master room with private bathroom. Clean and professional.', tenantProfile: { gender: 'Female', age: 32, race: 'Malay', occupation: 'HR Manager', employmentType: 'Employed', monthlyIncome: 5500, budget: 1400, preferredLocation: ['Shah Alam', 'Subang Jaya'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant11@test.com', password: hashedPw, role: 'tenant', name: 'Brian Lau Chun Wai', phone: '012-6677543', bio: 'Graphic designer. Creative professional, work from home occasionally.', tenantProfile: { gender: 'Male', age: 26, race: 'Chinese', occupation: 'Graphic Designer', employmentType: 'Employed', monthlyIncome: 4500, budget: 1200, preferredLocation: ['Bangsar', 'Mont Kiara'], rentalPeriod: '6-12 months', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant12@test.com', password: hashedPw, role: 'tenant', name: 'Preethi a/p Rajan', phone: '017-2233445', bio: 'Pharmacist at private hospital. Very clean and organised. Good security is important.', tenantProfile: { gender: 'Female', age: 28, race: 'Indian', occupation: 'Pharmacist', employmentType: 'Employed', monthlyIncome: 5000, budget: 1100, preferredLocation: ['Ampang', 'Wangsa Maju'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant13@test.com', password: hashedPw, role: 'tenant', name: 'Hafizuddin bin Mokhtar', phone: '011-55443322', bio: 'Oil and gas engineer. On project basis, need flexible lease. Good income.', tenantProfile: { gender: 'Male', age: 34, race: 'Malay', occupation: 'Engineer', employmentType: 'Employed', monthlyIncome: 8000, budget: 2000, preferredLocation: ['KLCC', 'Bangsar South'], rentalPeriod: '6-12 months', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant14@test.com', password: hashedPw, role: 'tenant', name: 'Michelle Yong Sze Yen', phone: '016-3344556', bio: 'Lawyer at city law firm. Always pays on time. Looking for premium unit near KL.', tenantProfile: { gender: 'Female', age: 31, race: 'Chinese', occupation: 'Lawyer', employmentType: 'Employed', monthlyIncome: 10000, budget: 3000, preferredLocation: ['KLCC', 'Bangsar'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant15@test.com', password: hashedPw, role: 'tenant', name: 'Azrul Nizam bin Ahmad', phone: '013-9988776', bio: 'Entrepreneur running e-commerce. Work from home. Need fast internet.', tenantProfile: { gender: 'Male', age: 29, race: 'Malay', occupation: 'Entrepreneur', employmentType: 'Self-employed', monthlyIncome: 6000, budget: 1600, preferredLocation: ['Petaling Jaya', 'Subang Jaya'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant16@test.com', password: hashedPw, role: 'tenant', name: 'Chong Jia Hui', phone: '012-1122334', bio: 'UX designer at a product company. Minimalist lifestyle. Very neat and tidy tenant.', tenantProfile: { gender: 'Female', age: 25, race: 'Chinese', occupation: 'UX Designer', employmentType: 'Employed', monthlyIncome: 5000, budget: 1300, preferredLocation: ['Bangsar South', 'Mid Valley'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant17@test.com', password: hashedPw, role: 'tenant', name: 'Mohamad Syafiq bin Razali', phone: '017-8899001', bio: 'Civil engineer on infrastructure project. Needs mid-term rental near site.', tenantProfile: { gender: 'Male', age: 28, race: 'Malay', occupation: 'Civil Engineer', employmentType: 'Employed', monthlyIncome: 5500, budget: 1200, preferredLocation: ['Shah Alam', 'Subang Jaya', 'Petaling Jaya'], rentalPeriod: '6-12 months', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant18@test.com', password: hashedPw, role: 'tenant', name: 'Anitha a/p Selvam', phone: '016-7766554', bio: 'Medical officer at government hospital. Responsible and tidy. Prefer female-friendly building.', tenantProfile: { gender: 'Female', age: 30, race: 'Indian', occupation: 'Medical Officer', employmentType: 'Employed', monthlyIncome: 6500, budget: 1400, preferredLocation: ['Cheras', 'Ampang', 'Wangsa Maju'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant19@test.com', password: hashedPw, role: 'tenant', name: 'Lee Kok Wai', phone: '013-4455667', bio: 'Operations manager. Stable income. Looking for well-maintained unit near highway.', tenantProfile: { gender: 'Male', age: 38, race: 'Chinese', occupation: 'Operations Manager', employmentType: 'Employed', monthlyIncome: 7000, budget: 1800, preferredLocation: ['Puchong', 'Subang Jaya', 'Shah Alam'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 2, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
    { email: 'tenant20@test.com', password: hashedPw, role: 'tenant', name: 'Farah Nadia binti Zainuddin', phone: '019-2233445', bio: 'Architect at a design firm. Creative professional. Looking for modern aesthetic unit.', tenantProfile: { gender: 'Female', age: 27, race: 'Malay', occupation: 'Architect', employmentType: 'Employed', monthlyIncome: 5800, budget: 1500, preferredLocation: ['Mont Kiara', 'Bangsar', 'KLCC'], rentalPeriod: '1-2 years', smokingStatus: false, petOwner: false, numOccupants: 1, nationality: 'Malaysian' }, averageRating: 0, totalReviews: 0 },
  ]);

  // ── 20 PROPERTIES ─────────────────────────────────────────────────────────
  const properties = await Property.insertMany([
    { owner: owners[0]._id, title: 'Cozy Master Room at Sunway Velocity', description: 'Beautifully furnished master room with private bathroom in Sunway Velocity. Walking distance to Cochrane MRT and Maluri MRT. Connected to Sunway Velocity Mall. High floor with great city views. Ideal for young professionals.', propertyType: 'Condominium', roomType: 'Master Room', location: { address: 'Sunway Velocity, Jalan Peel, Cheras', area: 'Cheras', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '55100', nearbyMRT: ['Cochrane MRT', 'Maluri MRT'], nearbyLRT: [], landmarks: ['Sunway Velocity Mall', 'AEON Maluri', 'Columbia Asia Hospital'] }, rental: 1200, deposit: 2400, utilitiesIncluded: false, utilitiesCost: 150, size: 350, bedrooms: 1, bathrooms: 1, floorLevel: 18, totalFloors: 38, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-01'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Study Table', 'Wardrobe'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', caption: 'Master bedroom' }, { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800', caption: 'Room interior' }, { url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800', caption: 'Bathroom' }], averageRating: 0, totalReviews: 0, views: rand(50, 500) },
    { owner: owners[0]._id, title: 'Studio Unit at EkoCheras Mall', description: 'Modern studio apartment directly connected to EkoCheras Mall via covered linkbridge. Full kitchen with premium appliances. High floor unit with stunning city skyline view. Perfect for urban professionals.', propertyType: 'Serviced Apartment', roomType: 'Whole Unit', location: { address: 'EkoCheras, Jalan Cheras', area: 'Cheras', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '56000', nearbyMRT: ['Taman Mutiara MRT'], nearbyLRT: [], landmarks: ['EkoCheras Mall', 'Cheras Leisure Mall'] }, rental: 1800, deposit: 3600, utilitiesIncluded: false, utilitiesCost: 200, size: 550, bedrooms: 1, bathrooms: 1, floorLevel: 25, totalFloors: 42, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-15'), minRentalPeriod: '12 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Microwave', 'TV', 'Study Table', 'Wardrobe', 'Kitchen Cabinet', 'Gas Stove', 'Balcony'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 2, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', caption: 'Studio overview' }, { url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800', caption: 'Kitchen' }, { url: 'https://images.unsplash.com/photo-1502005097973-6a7082348e28?w=800', caption: 'City view' }], averageRating: 0, totalReviews: 0, views: rand(50, 500) },
    { owner: owners[1]._id, title: 'Medium Room at Tropicana Gardens', description: 'Clean medium room in shared 3-bedroom unit. All utilities included — no hidden costs. Surian MRT station is practically at the doorstep. Female housemates. Perfect for daily commuters.', propertyType: 'Condominium', roomType: 'Medium Room', location: { address: 'Tropicana Gardens, Persiaran Surian', area: 'Kota Damansara', city: 'Petaling Jaya', state: 'Selangor', postcode: '47810', nearbyMRT: ['Surian MRT', 'Kota Damansara MRT'], nearbyLRT: [], landmarks: ['Tropicana Gardens Mall', 'Giant Kota Damansara'] }, rental: 900, deposit: 1800, utilitiesIncluded: true, utilitiesCost: 0, size: 250, bedrooms: 1, bathrooms: 1, floorLevel: 8, totalFloors: 28, furnishing: 'Fully Furnished', availableDate: new Date('2026-05-25'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Wardrobe', 'Study Table'], utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Female', photos: [{ url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', caption: 'Bedroom' }, { url: 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800', caption: 'Living room' }], averageRating: 0, totalReviews: 0, views: rand(50, 500) },
    { owner: owners[1]._id, title: 'Luxury 2BR at Marc Residences KLCC', description: 'Prestigious 2-bedroom unit with breathtaking Petronas Twin Towers view. Premium furnishings, concierge service. Walking distance to Pavilion KL and Suria KLCC. True luxury living in the heart of KL.', propertyType: 'Condominium', roomType: 'Whole Unit', location: { address: 'Marc Residences, Jalan Sultan Ismail', area: 'KLCC', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '50250', nearbyMRT: ['Bukit Bintang MRT'], nearbyLRT: ['KLCC LRT'], landmarks: ['Petronas Twin Towers', 'Pavilion KL', 'KLCC Park'] }, rental: 5500, deposit: 11000, utilitiesIncluded: false, utilitiesCost: 450, size: 1250, bedrooms: 2, bathrooms: 2, floorLevel: 38, totalFloors: 52, furnishing: 'Fully Furnished', availableDate: new Date('2026-07-01'), minRentalPeriod: '12 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Sauna', 'BBQ Area', 'Function Hall', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Microwave', 'TV', 'Wardrobe', 'Kitchen Cabinet', 'Gas Stove', 'Balcony'], utilitiesProvided: [], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 3, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800', caption: 'Living room' }, { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800', caption: 'Twin Towers view' }, { url: 'https://images.unsplash.com/photo-1631049421450-348ccd7f8949?w=800', caption: 'Master bedroom' }], averageRating: 0, totalReviews: 0, views: rand(100, 600) },
    { owner: owners[2]._id, title: 'Single Room at Arcoris Mont Kiara', description: 'Affordable single room in prestigious Arcoris development. All utilities included. Walking distance to Plaza Mont Kiara and Publika Shopping Gallery. Ideal for single working professional.', propertyType: 'Condominium', roomType: 'Single Room', location: { address: 'Arcoris, Jalan Kiara, Mont Kiara', area: 'Mont Kiara', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '50480', nearbyMRT: [], nearbyLRT: [], landmarks: ['Plaza Mont Kiara', 'Publika', '1Mont Kiara Mall'] }, rental: 850, deposit: 1700, utilitiesIncluded: true, utilitiesCost: 0, size: 200, bedrooms: 1, bathrooms: 1, floorLevel: 10, totalFloors: 24, furnishing: 'Fully Furnished', availableDate: new Date('2026-05-20'), minRentalPeriod: '3 months', facilities: ['Swimming Pool', 'Gym', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Study Table', 'Wardrobe'], utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: false, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800', caption: 'Single room' }, { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800', caption: 'Pool area' }], averageRating: 0, totalReviews: 0, views: rand(50, 400) },
    { owner: owners[2]._id, title: 'Master Room at Verve Suites Mont Kiara', description: 'Spacious master room with en-suite bathroom and walk-in wardrobe. Scandinavian-inspired interiors. Infinity pool and well-equipped gym. Premium lifestyle in Mont Kiara.', propertyType: 'Serviced Apartment', roomType: 'Master Room', location: { address: 'Verve Suites, Jalan Kiara 3', area: 'Mont Kiara', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '50480', nearbyMRT: [], nearbyLRT: [], landmarks: ['Publika', 'Plaza Mont Kiara'] }, rental: 1600, deposit: 3200, utilitiesIncluded: false, utilitiesCost: 180, size: 420, bedrooms: 1, bathrooms: 1, floorLevel: 20, totalFloors: 32, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-10'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Study Table', 'Wardrobe', 'Balcony'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 2, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800', caption: 'Master bedroom' }, { url: 'https://images.unsplash.com/photo-1600573472556-e636c2acda9e?w=800', caption: 'En-suite bathroom' }], averageRating: 0, totalReviews: 0, views: rand(50, 400) },
    { owner: owners[3]._id, title: 'Cozy Room at Cyberia SmartHomes', description: 'Comfortable furnished room in Cyberjaya. MRT connected. Ideal for MMU students or Cyberjaya workers. Utilities included, quiet neighbourhood.', propertyType: 'Condominium', roomType: 'Single Room', location: { address: 'Cyberia SmartHomes, Persiaran Multimedia, Cyberjaya', area: 'Cyberjaya', city: 'Cyberjaya', state: 'Selangor', postcode: '63000', nearbyMRT: ['Cyberjaya Utama MRT', 'Putrajaya Sentral MRT'], nearbyLRT: [], landmarks: ['MMU Cyberjaya', 'Tamarind Square', 'Alamanda Putrajaya'] }, rental: 650, deposit: 1300, utilitiesIncluded: true, utilitiesCost: 0, size: 180, bedrooms: 1, bathrooms: 1, floorLevel: 5, totalFloors: 18, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-01'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'Wifi', 'Air Conditioning', 'Water Heater', 'Study Table', 'Wardrobe'], utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800', caption: 'Room' }, { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800', caption: 'Study area' }], averageRating: 0, totalReviews: 0, views: rand(50, 300) },
    { owner: owners[4]._id, title: 'Female Room at Wangsa Maju Condo', description: 'Safe female-only room near Wangsa Maju LRT. Female owner and housemates. Access card system. Clean and comfortable environment for working ladies.', propertyType: 'Condominium', roomType: 'Medium Room', location: { address: 'Plaza Damas, Wangsa Maju', area: 'Wangsa Maju', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '53300', nearbyMRT: [], nearbyLRT: ['Wangsa Maju LRT', 'Gombak LRT'], landmarks: ['AEON Wangsa Maju', 'Columbia Asia Hospital'] }, rental: 750, deposit: 1500, utilitiesIncluded: true, utilitiesCost: 0, size: 220, bedrooms: 1, bathrooms: 1, floorLevel: 7, totalFloors: 20, furnishing: 'Fully Furnished', availableDate: new Date('2026-05-28'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Wardrobe'], utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Female', photos: [{ url: 'https://images.unsplash.com/photo-1617104678098-de229db51175?w=800', caption: 'Room' }, { url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800', caption: 'Kitchen' }], averageRating: 0, totalReviews: 0, views: rand(50, 300) },
    { owner: owners[5]._id, title: '3-Bedroom Condo at Puchong Prima', description: 'Spacious 3-bedroom condo near IOI Mall Puchong. Great for families or groups. Pet-friendly. Easy LDP highway access.', propertyType: 'Condominium', roomType: 'Whole Unit', location: { address: 'Puchong Prima, Jalan Puchong', area: 'Puchong', city: 'Puchong', state: 'Selangor', postcode: '47100', nearbyMRT: [], nearbyLRT: ['Pusat Bandar Puchong LRT'], landmarks: ['IOI Mall Puchong', 'Giant Puchong', 'Tesco Puchong'] }, rental: 2200, deposit: 4400, utilitiesIncluded: false, utilitiesCost: 250, size: 1100, bedrooms: 3, bathrooms: 2, floorLevel: 12, totalFloors: 25, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-01'), minRentalPeriod: '12 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'Playground', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'TV', 'Wardrobe', 'Kitchen Cabinet', 'Gas Stove'], utilitiesProvided: [], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: true, cookingAllowed: true, maxOccupants: 6, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800', caption: 'Living room' }, { url: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800', caption: 'Master bedroom' }], averageRating: 0, totalReviews: 0, views: rand(50, 400) },
    { owner: owners[5]._id, title: 'Master Room at Empire Subang', description: 'Well-furnished master room with private bathroom in Empire Subang. Mixed development with mall. Fast fibre internet included. Near Subang Jaya SS15 commercial strip.', propertyType: 'Serviced Apartment', roomType: 'Master Room', location: { address: 'Empire Subang, Jalan SS16/1, Subang Jaya', area: 'Subang Jaya', city: 'Subang Jaya', state: 'Selangor', postcode: '47500', nearbyMRT: [], nearbyLRT: ['SS15 LRT', 'Subang Jaya LRT'], landmarks: ['Empire Shopping Gallery', "Taylor's University", 'Sunway Pyramid'] }, rental: 1100, deposit: 2200, utilitiesIncluded: false, utilitiesCost: 120, size: 320, bedrooms: 1, bathrooms: 1, floorLevel: 14, totalFloors: 30, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-15'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Study Table', 'Wardrobe'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', caption: 'Master room' }, { url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800', caption: 'Bathroom' }], averageRating: 0, totalReviews: 0, views: rand(50, 400) },
    { owner: owners[6]._id, title: '2-Bedroom at I-City Shah Alam', description: 'Modern 2-bedroom serviced apartment in iconic i-City. Spectacular LED city views. Near Shah Alam city centre and Central i-City Mall. Well connected via NKVE and KESAS.', propertyType: 'Serviced Apartment', roomType: 'Whole Unit', location: { address: 'i-SoHo, I-City, Shah Alam', area: 'Shah Alam', city: 'Shah Alam', state: 'Selangor', postcode: '40150', nearbyMRT: [], nearbyLRT: [], landmarks: ['Central i-City Mall', 'Shah Alam Stadium', 'SACC Mall'] }, rental: 1800, deposit: 3600, utilitiesIncluded: false, utilitiesCost: 200, size: 750, bedrooms: 2, bathrooms: 2, floorLevel: 16, totalFloors: 28, furnishing: 'Fully Furnished', availableDate: new Date('2026-07-01'), minRentalPeriod: '12 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'TV', 'Wardrobe', 'Kitchen Cabinet', 'Balcony'], utilitiesProvided: [], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 3, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800', caption: 'Living room' }, { url: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=800', caption: 'Bedroom' }], averageRating: 0, totalReviews: 0, views: rand(50, 400) },
    { owner: owners[7]._id, title: 'Premium Studio at Bangsar South', description: 'Luxurious studio in The Vertical, Bangsar South. Part of prestigious integrated development. Kerinchi LRT 10 min walk. Corporate and expat-friendly neighbourhood.', propertyType: 'Serviced Apartment', roomType: 'Whole Unit', location: { address: 'The Vertical, Bangsar South', area: 'Bangsar South', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '59200', nearbyMRT: [], nearbyLRT: ['Kerinchi LRT', 'Pantai Dalam LRT'], landmarks: ['Nexus Bangsar South', 'Nu Sentral', 'Mid Valley Megamall'] }, rental: 2200, deposit: 4400, utilitiesIncluded: false, utilitiesCost: 220, size: 600, bedrooms: 1, bathrooms: 1, floorLevel: 22, totalFloors: 35, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-01'), minRentalPeriod: '12 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'BBQ Area', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Microwave', 'TV', 'Study Table', 'Wardrobe', 'Kitchen Cabinet', 'Balcony'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 2, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800', caption: 'Studio interior' }, { url: 'https://images.unsplash.com/photo-1502005097973-6a7082348e28?w=800', caption: 'City view' }], averageRating: 0, totalReviews: 0, views: rand(100, 600) },
    { owner: owners[7]._id, title: 'Sky Suite at Setia Sky Residences KLCC', description: 'Stunning sky suite with panoramic KLCC view. Sky pool on 50th floor. Premium branded appliances throughout. Ultimate luxury living in Kuala Lumpur.', propertyType: 'Condominium', roomType: 'Whole Unit', location: { address: 'Setia Sky Residences, Jalan Raja Muda Abdul Aziz', area: 'KLCC', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '50300', nearbyMRT: [], nearbyLRT: ['Titiwangsa LRT', 'KLCC LRT'], landmarks: ['Petronas Twin Towers', 'KLCC Park', 'Chow Kit'] }, rental: 6500, deposit: 13000, utilitiesIncluded: false, utilitiesCost: 600, size: 1800, bedrooms: 3, bathrooms: 3, floorLevel: 48, totalFloors: 55, furnishing: 'Fully Furnished', availableDate: new Date('2026-08-01'), minRentalPeriod: '12 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Sauna', 'Tennis Court', 'BBQ Area', 'Function Hall', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Microwave', 'TV', 'Wardrobe', 'Kitchen Cabinet', 'Gas Stove', 'Balcony'], utilitiesProvided: [], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 5, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1615873968403-89e068629265?w=800', caption: 'Sky pool' }, { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800', caption: 'Living room' }], averageRating: 0, totalReviews: 0, views: rand(100, 700) },
    { owner: owners[8]._id, title: 'Single Room at Damansara Perdana', description: 'Affordable single room in well-maintained Damansara Perdana condo. Near Encorp Strand Mall. Easy Sprint Highway and Penchala Link access. Quiet established neighbourhood.', propertyType: 'Condominium', roomType: 'Single Room', location: { address: 'Perdana View, Damansara Perdana', area: 'Damansara Utama', city: 'Petaling Jaya', state: 'Selangor', postcode: '47820', nearbyMRT: ['Mutiara Damansara MRT'], nearbyLRT: [], landmarks: ['Encorp Strand Mall', 'The Curve', 'IKEA Damansara'] }, rental: 700, deposit: 1400, utilitiesIncluded: true, utilitiesCost: 0, size: 170, bedrooms: 1, bathrooms: 1, floorLevel: 6, totalFloors: 18, furnishing: 'Fully Furnished', availableDate: new Date('2026-05-30'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Parking', 'Security Guard', 'Wifi', 'Air Conditioning', 'Water Heater', 'Wardrobe'], utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: false, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=800', caption: 'Single room' }], averageRating: 0, totalReviews: 0, views: rand(50, 300) },
    { owner: owners[8]._id, title: 'Medium Room at Kepong near MRT', description: 'Spacious medium room near Kepong Baru MRT. Shared with 2 working adults. Very clean. Near Giant Kepong and Kepong Metropolitan Park.', propertyType: 'Condominium', roomType: 'Medium Room', location: { address: 'Maxim Citylights, Jalan Kepong', area: 'Kepong', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '52100', nearbyMRT: ['Kepong Baru MRT', 'Jalan Ipoh MRT'], nearbyLRT: [], landmarks: ['Giant Kepong', 'Kepong Metropolitan Park'] }, rental: 650, deposit: 1300, utilitiesIncluded: true, utilitiesCost: 0, size: 230, bedrooms: 1, bathrooms: 1, floorLevel: 9, totalFloors: 22, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-05'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'Wifi', 'Air Conditioning', 'Water Heater', 'Wardrobe', 'Study Table'], utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1617104678098-de229db51175?w=800', caption: 'Bedroom' }, { url: 'https://images.unsplash.com/photo-1560185127-6ed189bf02f4?w=800', caption: 'Common area' }], averageRating: 0, totalReviews: 0, views: rand(50, 300) },
    { owner: owners[9]._id, title: 'Master Room at Bukit Jalil Condo', description: 'Nice furnished master room near Bukit Jalil LRT. Near Pavilion Bukit Jalil and National Stadium. Great LRT connectivity to KL city centre.', propertyType: 'Condominium', roomType: 'Master Room', location: { address: 'The Peak Residences, Bukit Jalil', area: 'Bukit Jalil', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '57000', nearbyMRT: [], nearbyLRT: ['Bukit Jalil LRT', 'Sri Petaling LRT'], landmarks: ['Pavilion Bukit Jalil', 'National Sports Complex'] }, rental: 1000, deposit: 2000, utilitiesIncluded: false, utilitiesCost: 130, size: 300, bedrooms: 1, bathrooms: 1, floorLevel: 11, totalFloors: 28, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-01'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Study Table', 'Wardrobe'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800', caption: 'Master room' }, { url: 'https://images.unsplash.com/photo-1615873968403-89e068629265?w=800', caption: 'Pool view' }], averageRating: 0, totalReviews: 0, views: rand(50, 400) },
    { owner: owners[9]._id, title: 'Modern Studio at The Fennel Sentul', description: 'Trendy studio in The Fennel, Sentul East. Part of YTL Sentul regeneration. Sky lounge and infinity pool. KTM and MRT accessible. Near Sentul Park.', propertyType: 'Serviced Apartment', roomType: 'Whole Unit', location: { address: 'The Fennel, Sentul East', area: 'Sentul', city: 'Kuala Lumpur', state: 'Kuala Lumpur', postcode: '51000', nearbyMRT: ['Sentul MRT'], nearbyLRT: [], landmarks: ['Sentul Park', 'KTM Sentul'] }, rental: 1500, deposit: 3000, utilitiesIncluded: false, utilitiesCost: 160, size: 500, bedrooms: 1, bathrooms: 1, floorLevel: 17, totalFloors: 35, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-20'), minRentalPeriod: '12 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'CCTV', 'BBQ Area', 'Function Hall', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'Microwave', 'TV', 'Wardrobe', 'Kitchen Cabinet', 'Balcony'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 2, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', caption: 'Studio unit' }, { url: 'https://images.unsplash.com/photo-1502005097973-6a7082348e28?w=800', caption: 'Balcony view' }], averageRating: 0, totalReviews: 0, views: rand(50, 400) },
    { owner: owners[3]._id, title: '1-Bedroom at Cyberjaya near MMU', description: 'Clean 1-bedroom unit near MMU Cyberjaya campus. Perfect for lecturers or postgraduate students. Covered parking included.', propertyType: 'Condominium', roomType: 'Whole Unit', location: { address: 'Lakeview Residences, Persiaran Apec, Cyberjaya', area: 'Cyberjaya', city: 'Cyberjaya', state: 'Selangor', postcode: '63000', nearbyMRT: ['Cyberjaya Utama MRT'], nearbyLRT: [], landmarks: ['MMU Cyberjaya', 'LimKokWing University', 'Shaftsbury Square'] }, rental: 1200, deposit: 2400, utilitiesIncluded: false, utilitiesCost: 150, size: 650, bedrooms: 1, bathrooms: 1, floorLevel: 8, totalFloors: 15, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-01'), minRentalPeriod: '12 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'Wifi', 'Air Conditioning', 'Water Heater', 'Washing Machine', 'Refrigerator', 'TV', 'Wardrobe', 'Kitchen Cabinet'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 2, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800', caption: 'Living room' }, { url: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800', caption: 'Bedroom' }], averageRating: 0, totalReviews: 0, views: rand(50, 300) },
    { owner: owners[4]._id, title: 'Single Room in Ampang near Diplomatic Area', description: 'Well-maintained single room in Ampang near diplomatic enclave. Quiet, secure, mixed local and expat community. Easy KLCC access.', propertyType: 'Condominium', roomType: 'Single Room', location: { address: 'Mewah Court, Ampang', area: 'Ampang', city: 'Ampang', state: 'Selangor', postcode: '68000', nearbyMRT: [], nearbyLRT: ['Ampang LRT', 'Pandan Jaya LRT'], landmarks: ['Ampang Point', 'Great Eastern Mall'] }, rental: 800, deposit: 1600, utilitiesIncluded: true, utilitiesCost: 0, size: 190, bedrooms: 1, bathrooms: 1, floorLevel: 4, totalFloors: 14, furnishing: 'Fully Furnished', availableDate: new Date('2026-05-25'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Parking', 'Security Guard', 'Wifi', 'Air Conditioning', 'Water Heater', 'Wardrobe'], utilitiesProvided: ['Electricity', 'Water', 'WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: false, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800', caption: 'Single room' }], averageRating: 0, totalReviews: 0, views: rand(50, 300) },
    { owner: owners[6]._id, title: 'Affordable Room at Setia Alam', description: 'Budget-friendly furnished room in Setia Alam. Near Setia City Mall. Good highway access. Ideal for professionals working in Shah Alam.', propertyType: 'Condominium', roomType: 'Medium Room', location: { address: 'Ritze Perdana 2, Setia Alam', area: 'Setia Alam', city: 'Shah Alam', state: 'Selangor', postcode: '40170', nearbyMRT: [], nearbyLRT: [], landmarks: ['Setia City Mall', 'Setia City Convention Centre', 'AEON Shah Alam'] }, rental: 750, deposit: 1500, utilitiesIncluded: false, utilitiesCost: 100, size: 240, bedrooms: 1, bathrooms: 1, floorLevel: 6, totalFloors: 16, furnishing: 'Fully Furnished', availableDate: new Date('2026-06-10'), minRentalPeriod: '6 months', facilities: ['Swimming Pool', 'Gym', 'Parking', 'Security Guard', 'Wifi', 'Air Conditioning', 'Water Heater', 'Wardrobe', 'Study Table'], utilitiesProvided: ['WiFi'], allowedTenants: ['Any Race'], smokingAllowed: false, petsAllowed: false, cookingAllowed: true, maxOccupants: 1, preferredGender: 'Any', photos: [{ url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', caption: 'Bedroom' }, { url: 'https://images.unsplash.com/photo-1615873968403-89e068629265?w=800', caption: 'Pool' }], averageRating: 0, totalReviews: 0, views: rand(50, 300) },
  ]);

  console.log(`✅ Created ${owners.length} owners, ${tenants.length} tenants, ${properties.length} properties`);

  // ── GENERATE MANY REVIEWS PER PROPERTY & TENANT ──────────────────────────
  console.log('📝 Generating reviews...');

  const allReviews = [];
  const allRequests = [];
  let requestCount = 0;

  for (let pi = 0; pi < properties.length; pi++) {
    const prop = properties[pi];
    const propOwner = owners.find(o => o._id.equals(prop.owner));
    const numReviews = rand(8, 15); // 8-15 reviews per property

    // Shuffle tenants for this property
    const reviewingTenants = shuffle(tenants).slice(0, numReviews);

    for (let ti = 0; ti < reviewingTenants.length; ti++) {
      const tenant = reviewingTenants[ti];
      const isPositive = Math.random() > 0.2; // 80% positive reviews
      const rating = isPositive ? rand(4, 5) : rand(2, 3);

      // Create completed rental request
      const chatRoomId = `chat_${Date.now()}_${requestCount++}`;
      const moveInDate = new Date(2024, rand(0, 11), rand(1, 28));
      const moveOutDate = new Date(moveInDate.getTime() + rand(6, 18) * 30 * 24 * 60 * 60 * 1000);
      const reviewDate = new Date(moveOutDate.getTime() + rand(1, 30) * 24 * 60 * 60 * 1000);

      const request = {
        tenant: tenant._id, owner: prop.owner, property: prop._id,
        message: `Hi, I am interested in the ${prop.roomType.toLowerCase()} at ${prop.title.split(' at ')[1] || prop.title}. I am a ${tenant.tenantProfile.occupation} looking for a clean place.`,
        moveInDate, rentalPeriod: pick(['6 months', '12 months', '1-2 years']),
        occupants: tenant.tenantProfile.numOccupants,
        status: 'completed', chatRoomId,
        respondedAt: new Date(moveInDate.getTime() - rand(5, 20) * 24 * 60 * 60 * 1000),
        completedAt: moveOutDate,
        tenantReviewWritten: true, ownerReviewWritten: true,
      };
      allRequests.push(request);

      // Property review by tenant
      allReviews.push({
        reviewer: tenant._id, reviewerRole: 'tenant',
        targetType: 'property', targetProperty: prop._id, targetUser: prop.owner,
        overallRating: rating,
        title: pick(isPositive ? PROPERTY_REVIEW_TITLES.slice(0, 18) : PROPERTY_REVIEW_TITLES.slice(18)),
        content: pick(isPositive ? PROPERTY_REVIEW_CONTENTS : NEGATIVE_REVIEW_CONTENTS),
        propertyRatings: {
          cleanliness: isPositive ? rand(4, 5) : rand(2, 3),
          maintenance: isPositive ? rand(4, 5) : rand(2, 3),
          valueForMoney: isPositive ? rand(4, 5) : rand(3, 4),
          location: rand(3, 5),
          ownerResponsiveness: isPositive ? rand(4, 5) : rand(2, 3),
        },
        stayPeriod: { from: moveInDate, to: moveOutDate },
        isVerified: true,
        createdAt: reviewDate,
      });
    }
  }

  // Insert all requests and get their IDs
  const insertedRequests = await RentalRequest.insertMany(allRequests);

  // Attach request IDs to reviews
  for (let i = 0; i < allReviews.length; i++) {
    allReviews[i].rentalRequest = insertedRequests[i]._id;
  }

  // Owner reviews of tenants (10-15 per tenant)
  for (let ti = 0; ti < tenants.length; ti++) {
    const tenant = tenants[ti];
    const numOwnerReviews = rand(8, 14);
    const reviewingOwners = shuffle(owners).slice(0, numOwnerReviews);

    for (const owner of reviewingOwners) {
      const isPositive = Math.random() > 0.15; // 85% positive
      const rating = isPositive ? rand(4, 5) : rand(2, 3);
      const reviewDate = new Date(2025, rand(0, 11), rand(1, 28));

      // Find an existing completed request for this tenant+owner pair, or create standalone
      allReviews.push({
        reviewer: owner._id, reviewerRole: 'owner',
        targetType: 'tenant', targetUser: tenant._id,
        overallRating: rating,
        title: pick(isPositive ? TENANT_REVIEW_TITLES.slice(0, 10) : TENANT_REVIEW_TITLES.slice(10)),
        content: pick(isPositive ? TENANT_REVIEW_CONTENTS_POSITIVE : TENANT_REVIEW_CONTENTS_NEGATIVE),
        tenantRatings: {
          cleanliness: isPositive ? rand(4, 5) : rand(1, 3),
          rentPayment: isPositive ? rand(4, 5) : rand(3, 4),
          communication: isPositive ? rand(4, 5) : rand(2, 3),
          propertyRespect: isPositive ? rand(4, 5) : rand(2, 3),
          wouldRentAgain: isPositive,
        },
        createdAt: reviewDate,
      });
    }
  }

  const insertedReviews = await Review.insertMany(allReviews);
  console.log(`✅ Created ${insertedReviews.length} reviews`);

  // ── RECALCULATE ALL RATINGS ───────────────────────────────────────────────
  console.log('📊 Recalculating all ratings...');

  for (const prop of properties) {
    const revs = await Review.find({ targetProperty: prop._id });
    const avg = revs.length ? revs.reduce((s, r) => s + r.overallRating, 0) / revs.length : 0;
    await Property.findByIdAndUpdate(prop._id, {
      averageRating: Math.round(avg * 10) / 10,
      totalReviews: revs.length,
    });
  }

  for (const owner of owners) {
    const revs = await Review.find({ targetUser: owner._id, reviewerRole: 'tenant' });
    const avg = revs.length ? revs.reduce((s, r) => s + r.overallRating, 0) / revs.length : 0;
    await User.findByIdAndUpdate(owner._id, {
      averageRating: Math.round(avg * 10) / 10,
      totalReviews: revs.length,
    });
  }

  for (const tenant of tenants) {
    const revs = await Review.find({ targetUser: tenant._id, reviewerRole: 'owner' });
    const avg = revs.length ? revs.reduce((s, r) => s + r.overallRating, 0) / revs.length : 0;
    await User.findByIdAndUpdate(tenant._id, {
      averageRating: Math.round(avg * 10) / 10,
      totalReviews: revs.length,
    });
  }

  // ── SUMMARY ───────────────────────────────────────────────────────────────
  const finalProps = await Property.find({}, 'title rental averageRating totalReviews');
  console.log('\n✅ Seed complete!\n');
  console.log(`📦 ${properties.length} Properties:`);
  finalProps.forEach(p => console.log(`   RM${p.rental}/mo | ${p.title} | ⭐${p.averageRating} (${p.totalReviews} reviews)`));
  console.log('\n🔑 Test accounts (password: password123)');
  console.log('   Owners:  owner1@test.com to owner10@test.com');
  console.log('   Tenants: tenant1@test.com to tenant20@test.com');

  await mongoose.disconnect();
  console.log('\n🎉 Done!');
};

seed().catch(err => { console.error('❌ Seed error:', err.message); process.exit(1); });