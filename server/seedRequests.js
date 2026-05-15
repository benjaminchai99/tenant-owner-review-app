require('dotenv').config();
const mongoose = require('mongoose');

const User = require('./models/User');
const Property = require('./models/Property');
const RentalRequest = require('./models/RentalRequest');
const Message = require('./models/Message');

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

const TENANT_MESSAGES = [
  'Hi, I am interested in this room. I am a working professional and very clean and tidy. Can we arrange a viewing?',
  'Hello! This place looks perfect for me. I work nearby and need a quiet place to rest after work. Please let me know if it is still available.',
  'Good day! I came across your listing and it matches exactly what I am looking for. I have good rental history and can provide references.',
  'Hi there, I am relocating to KL for work next month and urgently need a room. Your place looks great — would love to discuss further.',
  'Hello, I am a fresh graduate who just started working. Very responsible and clean. Budget is tight but I can manage the rent comfortably.',
  'Hi! I have been looking for a room in this area for a while. I work from home so I am around most of the day but very quiet. No pets, no smoking.',
  'Good morning! I am very interested in this property. I am currently renting nearby and looking to upgrade. Can I do a viewing this weekend?',
  'Hi, I found your listing on RoomReview. The location is perfect for my commute. I am a nurse working shifts — very quiet and clean tenant.',
  'Hello! This room looks exactly what I need. I am a single professional, no pets, non-smoker. Can provide 3 months payslip and employment letter.',
  'Hi, I am interested! I am an engineer working in the area. Very tidy and responsible. Would love to have a chat about the tenancy details.',
  'Good day! The facilities look amazing. I am looking for a place for at least 1 year. Stable income and good rental track record.',
  'Hi! I am relocating from Penang to KL for a new job. Need to move in by next month. This place looks perfect — is it still available?',
  'Hello, I am a postgraduate student at a nearby university. Part-time job income plus allowance. Can pay 2 months deposit upfront.',
  'Hi there! I have been renting in KL for 3 years and always pay on time. Looking for a nicer place now that I have gotten a promotion.',
  'Good day! I am a civil servant looking for a long-term rental. Very stable income and extremely clean tenant. References available.',
];

const OWNER_ACCEPT_MESSAGES = [
  'Hi! Thank you for your interest. I have reviewed your profile and I am happy to accept your request. When would you like to move in?',
  'Hello! Your application looks good. I am pleased to accept you as my tenant. Please prepare the deposit and we can proceed with the tenancy agreement.',
  'Great news! Your request has been approved. You seem like a responsible tenant. Let us schedule a time to sign the agreement and hand over the keys.',
  'Hi, I am glad to accept your request. Your profile checks out well. Please bring your IC and latest 3 months payslip when we meet.',
  'Welcome! I am happy to have you as my tenant. The room will be ready for you on your preferred move-in date. Let us sort out the paperwork this week.',
];

const OWNER_REJECT_MESSAGES = [
  'Hi, thank you for your interest. Unfortunately I have already accepted another tenant for this room. Best of luck with your search!',
  'Hello, thank you for applying. After careful consideration, I have decided to go with another applicant who better fits my requirements. Sorry about this.',
  'Hi, I appreciate your interest but I am looking for a tenant with a longer minimum stay. Your required period does not quite match. Wishing you all the best.',
  'Thank you for your application. Unfortunately the unit is no longer available as I have just accepted another tenant. Do check back for future listings!',
  'Hello, sorry to inform you that I have chosen a different applicant this time. It was a tough decision. I hope you find a great place soon!',
];

const TENANT_CHAT_REPLIES = [
  'Thank you so much! I am very excited. I can move in on the agreed date. What documents do I need to prepare?',
  'That is great news! Thank you for accepting my application. I will prepare all the necessary documents. See you soon!',
  'Wonderful! I am looking forward to it. I will transfer the deposit once we agree on the tenancy terms. Please send me the agreement when ready.',
  'Thank you! I can come this Saturday to sign the agreement and do a final viewing. What time works for you?',
  'Great! I will start packing. Can I bring a friend to help me move in? Also, is parking included?',
];

const FOLLOW_UP_MESSAGES = [
  'Just to confirm, the monthly rent is as listed right? And utilities are separate?',
  'Hi, quick question — is there any flexibility on the move-in date? I might need one more week.',
  'Hello, I wanted to check if the parking bay is included in the rent or is it separate?',
  'Hi, just checking — can I install a small shelf in the room? I will remove it when I leave.',
  'Hello, is it okay if I receive parcels at the unit? I do a lot of online shopping.',
];

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Load existing data
  const owners = await User.find({ role: 'owner' });
  const tenants = await User.find({ role: 'tenant' });
  const properties = await Property.find({});

  if (owners.length === 0 || tenants.length === 0 || properties.length === 0) {
    console.log('❌ No owners/tenants/properties found. Run node seed.js first!');
    process.exit(1);
  }

  console.log(`📦 Found: ${owners.length} owners, ${tenants.length} tenants, ${properties.length} properties`);

  // Clear existing requests and messages only
  await RentalRequest.deleteMany({});
  await Message.deleteMany({});
  console.log('🗑️  Cleared existing requests and messages');

  const allRequests = [];
  const allMessages = [];

  // Status distribution: pending 25%, accepted 25%, rejected 25%, completed 25%
  const STATUS_POOL = [
    ...Array(25).fill('pending'),
    ...Array(25).fill('accepted'),
    ...Array(25).fill('rejected'),
    ...Array(25).fill('completed'),
  ];

  let totalRequests = 0;

  for (const owner of owners) {
    // Get properties belonging to this owner
    const ownerProperties = properties.filter(p => p.owner.equals(owner._id));
    if (ownerProperties.length === 0) continue;

    const numRequests = rand(10, 20);
    const shuffledTenants = shuffle(tenants);
    const statuses = shuffle([...STATUS_POOL]).slice(0, numRequests);

    console.log(`\n👤 ${owner.name}: generating ${numRequests} requests across ${ownerProperties.length} properties`);

    for (let i = 0; i < numRequests; i++) {
      const tenant = shuffledTenants[i % shuffledTenants.length];
      const property = pick(ownerProperties);
      const status = statuses[i];

      // Generate realistic dates
      const daysAgo = rand(1, 365);
      const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      const moveInDate = new Date(createdAt.getTime() + rand(14, 60) * 24 * 60 * 60 * 1000);

      let respondedAt = null;
      let completedAt = null;
      let chatRoomId = null;

      if (status !== 'pending') {
        respondedAt = new Date(createdAt.getTime() + rand(1, 7) * 24 * 60 * 60 * 1000);
      }
      if (status === 'accepted' || status === 'completed') {
        chatRoomId = `chat_${owner._id}_${tenant._id}_${Date.now()}_${i}`;
      }
      if (status === 'completed') {
        completedAt = new Date(moveInDate.getTime() + rand(180, 540) * 24 * 60 * 60 * 1000);
      }

      const request = {
        tenant: tenant._id,
        owner: owner._id,
        property: property._id,
        message: pick(TENANT_MESSAGES),
        moveInDate,
        rentalPeriod: pick(['3 months', '6 months', '12 months', '1-2 years']),
        occupants: rand(1, Math.min(2, property.maxOccupants || 2)),
        status,
        chatRoomId,
        respondedAt,
        completedAt,
        tenantReviewWritten: status === 'completed',
        ownerReviewWritten: status === 'completed',
        createdAt,
        updatedAt: respondedAt || createdAt,
      };

      allRequests.push(request);

      // Generate chat messages for accepted and completed requests
      if ((status === 'accepted' || status === 'completed') && chatRoomId) {
        const baseTime = respondedAt || createdAt;

        // Owner accept message
        allMessages.push({
          roomId: chatRoomId,
          sender: owner._id,
          content: pick(OWNER_ACCEPT_MESSAGES),
          readBy: [owner._id, tenant._id],
          createdAt: new Date(baseTime.getTime() + rand(1, 60) * 60 * 1000),
        });

        // Tenant reply
        allMessages.push({
          roomId: chatRoomId,
          sender: tenant._id,
          content: pick(TENANT_CHAT_REPLIES),
          readBy: [owner._id, tenant._id],
          createdAt: new Date(baseTime.getTime() + rand(60, 180) * 60 * 1000),
        });

        // Additional follow-up messages (2-5 more)
        const numFollowUps = rand(2, 5);
        for (let f = 0; f < numFollowUps; f++) {
          const isOwner = f % 2 === 0;
          allMessages.push({
            roomId: chatRoomId,
            sender: isOwner ? owner._id : tenant._id,
            content: isOwner
              ? `Please bring your IC, latest 3 months payslip and ${rand(1, 2)} month${rand(1,2) > 1 ? 's' : ''} deposit. We can meet on ${pick(['Monday', 'Tuesday', 'Wednesday', 'Saturday', 'Sunday'])} at ${rand(9, 17)}:00.`
              : pick(FOLLOW_UP_MESSAGES),
            readBy: status === 'completed' ? [owner._id, tenant._id] : [isOwner ? owner._id : tenant._id],
            createdAt: new Date(baseTime.getTime() + rand(180 + f * 60, 360 + f * 120) * 60 * 1000),
          });
        }

        // For completed ones, add final messages
        if (status === 'completed') {
          allMessages.push({
            roomId: chatRoomId,
            sender: tenant._id,
            content: 'Hi, just to let you know I have transferred this month rent. Please check your account. Thank you!',
            readBy: [owner._id, tenant._id],
            createdAt: new Date(moveInDate.getTime() + rand(25, 30) * 24 * 60 * 60 * 1000),
          });
          allMessages.push({
            roomId: chatRoomId,
            sender: owner._id,
            content: 'Received, thank you! Please let me know if you need anything.',
            readBy: [owner._id, tenant._id],
            createdAt: new Date(moveInDate.getTime() + rand(30, 35) * 24 * 60 * 60 * 1000),
          });
        }
      }

      totalRequests++;
    }
  }

  // Insert all requests and messages
  const insertedRequests = await RentalRequest.insertMany(allRequests);
  const insertedMessages = await Message.insertMany(allMessages);

  // ── SUMMARY ───────────────────────────────────────────────────────────────
  const pendingCount = allRequests.filter(r => r.status === 'pending').length;
  const acceptedCount = allRequests.filter(r => r.status === 'accepted').length;
  const rejectedCount = allRequests.filter(r => r.status === 'rejected').length;
  const completedCount = allRequests.filter(r => r.status === 'completed').length;

  console.log('\n✅ Requests seed complete!\n');
  console.log(`📊 Total requests: ${insertedRequests.length}`);
  console.log(`   ⏳ Pending:   ${pendingCount}`);
  console.log(`   ✅ Accepted:  ${acceptedCount}`);
  console.log(`   ❌ Rejected:  ${rejectedCount}`);
  console.log(`   🏁 Completed: ${completedCount}`);
  console.log(`\n💬 Total messages: ${insertedMessages.length}`);

  console.log('\n📋 Per owner breakdown:');
  for (const owner of owners) {
    const ownerReqs = allRequests.filter(r => r.owner.equals(owner._id));
    if (ownerReqs.length > 0) {
      const p = ownerReqs.filter(r => r.status === 'pending').length;
      const a = ownerReqs.filter(r => r.status === 'accepted').length;
      const r = ownerReqs.filter(r => r.status === 'rejected').length;
      const c = ownerReqs.filter(r => r.status === 'completed').length;
      console.log(`   ${owner.name}: ${ownerReqs.length} total | ⏳${p} ✅${a} ❌${r} 🏁${c}`);
    }
  }

  await mongoose.disconnect();
  console.log('\n🎉 Done! Log in as any owner to see their requests.');
};

seed().catch(err => { console.error('❌ Error:', err.message); process.exit(1); });