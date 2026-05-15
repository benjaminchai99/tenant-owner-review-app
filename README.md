# 🏠 RoomReview Malaysia

A full-stack tenant-owner review platform for Malaysia, built with **React**, **Node.js/Express**, and **MongoDB Atlas**.

> Tenants can search properties, read reviews, and submit rental requests. Owners can screen tenants via reviews before accepting. Both parties review each other after tenancy — creating a trust layer in the Malaysian rental market.

![Hero](https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=1200)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔍 Smart Search | Search by area, condo name, city — focused on Klang Valley |
| ⭐ Reviews | Tenants review properties & owners. Owners review tenants. |
| 👤 Profiles | Tenants: gender, race, occupation, budget, smoking, pets. Owners: company, experience |
| 📩 Rental Requests | Tenants submit requests; owners view tenant ratings before accepting |
| 💬 Real-time Chat | Socket.IO-powered messaging between accepted tenant and owner |
| 🔒 Auth | JWT-based auth with role-based guards (tenant/owner) |
| 📱 Responsive | Mobile-first design |

---

## 🛠️ Tech Stack

- **Frontend**: React 18, React Router 6, Axios, Socket.IO-client, date-fns, react-icons
- **Backend**: Node.js, Express 4, Socket.IO 4
- **Database**: MongoDB Atlas + Mongoose
- **Auth**: JWT + bcryptjs
- **Styling**: Pure CSS with CSS variables

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/roomreview.git
cd roomreview
npm run install-all
```

### 2. Set Up MongoDB Atlas

1. Go to [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas) → Create free account
2. Create a new **Cluster** (free M0 tier)
3. Under **Database Access** → Add user with password
4. Under **Network Access** → Add `0.0.0.0/0` (allow all, for dev)
5. Click **Connect** → **Drivers** → Copy your connection string

### 3. Configure Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/roomreview
JWT_SECRET=your_super_secret_key_minimum_32_chars
PORT=5000
CLIENT_URL=http://localhost:3000
```

### 4. Seed Sample Data (optional)

```bash
npm run seed
```

This creates:
- 3 owners (owner1@test.com, owner2@test.com, owner3@test.com)
- 3 tenants (tenant1@test.com, tenant2@test.com, tenant3@test.com)
- 6 Klang Valley property listings
- Sample reviews

**Password for all test accounts: `password123`**

### 5. Run in Development

```bash
# From root directory - runs both server and client
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 📁 Project Structure

```
roomreview/
├── package.json              # Root scripts with concurrently
├── .gitignore
├── README.md
│
├── server/
│   ├── index.js              # Express + Socket.IO main server
│   ├── package.json
│   ├── .env.example
│   ├── seed.js               # Seed script
│   ├── middleware/
│   │   └── auth.js           # JWT middleware
│   ├── models/
│   │   ├── User.js           # User (tenant/owner) model
│   │   ├── Property.js       # Property listing model
│   │   ├── Review.js         # Review model (property/tenant/owner)
│   │   ├── RentalRequest.js  # Request model
│   │   └── Message.js        # Chat message model
│   └── routes/
│       ├── auth.js           # Register, Login
│       ├── users.js          # Profile CRUD
│       ├── properties.js     # Property CRUD + search
│       ├── reviews.js        # Create/get reviews, vote helpful
│       ├── requests.js       # Rental requests + accept/reject
│       ├── chat.js           # Chat history API
│       └── locations.js      # Klang Valley areas & condos autocomplete
│
└── client/
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── App.js
        ├── index.css
        ├── utils/api.js
        ├── context/AuthContext.js
        ├── components/
        │   ├── Navbar.js
        │   ├── PropertyCard.js
        │   ├── ReviewCard.js
        │   └── StarRating.js
        └── pages/
            ├── HomePage.js
            ├── SearchPage.js
            ├── PropertyDetailPage.js
            ├── LoginPage.js
            ├── RegisterPage.js
            ├── UserProfilePage.js
            ├── WriteReviewPage.js
            └── Dashboard/
                ├── ProfilePage.js
                ├── MyPropertiesPage.js
                ├── AddPropertyPage.js
                ├── RequestsPage.js
                ├── MyRequestsPage.js
                └── ChatPage.js
```

---

## 🔌 API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | — | Register user |
| POST | /api/auth/login | — | Login |
| GET | /api/users/me | ✓ | Get own profile |
| PUT | /api/users/profile | ✓ | Update profile |
| GET | /api/users/:id | — | Public profile |
| GET | /api/properties | — | List/search properties |
| POST | /api/properties | Owner | Create property |
| GET | /api/properties/:id | — | Property details |
| PUT | /api/properties/:id | Owner | Update property |
| DELETE | /api/properties/:id | Owner | Delete property |
| POST | /api/reviews | ✓ | Submit review |
| GET | /api/reviews/property/:id | — | Property reviews |
| GET | /api/reviews/user/:id | — | User reviews |
| POST | /api/requests | Tenant | Submit request |
| GET | /api/requests/owner | Owner | Owner's requests |
| GET | /api/requests/tenant | Tenant | Tenant's requests |
| PUT | /api/requests/:id/respond | Owner | Accept/decline |
| GET | /api/chat/:roomId | ✓ | Get messages |
| GET | /api/chat/rooms/list | ✓ | Active chat rooms |
| GET | /api/locations/autocomplete | — | Search suggestions |

---

## 🚢 Deploy to Production

### Option A: Render.com (recommended — free tier)

1. Push to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set:
   - **Build Command**: `cd client && npm install && npm run build && cd ../server && npm install`
   - **Start Command**: `cd server && node index.js`
   - **Environment**: Add all `.env` variables
   - Set `NODE_ENV=production`
   - Set `CLIENT_URL` to your Render URL

### Option B: Railway.app

1. Push to GitHub
2. Import project on [railway.app](https://railway.app)
3. Add environment variables in dashboard
4. Deploy automatically

### Option C: VPS (DigitalOcean, etc.)

```bash
# Install PM2
npm install -g pm2

# Build client
cd client && npm run build

# Start server
cd ../server
NODE_ENV=production pm2 start index.js --name roomreview
```

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | ✅ | MongoDB Atlas connection string |
| `JWT_SECRET` | ✅ | Secret for JWT tokens (min 32 chars) |
| `PORT` | — | Server port (default: 5000) |
| `CLIENT_URL` | — | Frontend URL for CORS |
| `NODE_ENV` | — | `development` or `production` |
| `CLOUDINARY_CLOUD_NAME` | Optional | For photo uploads |
| `CLOUDINARY_API_KEY` | Optional | Cloudinary key |
| `CLOUDINARY_API_SECRET` | Optional | Cloudinary secret |

---

## 📦 Future Enhancements

- [ ] Cloudinary photo upload for properties and avatars
- [ ] Email notifications (NodeMailer) on request accept/reject
- [ ] Push notifications
- [ ] Map view (Google Maps API) for property locations
- [ ] Advanced tenant screening filters
- [ ] Admin dashboard for moderation
- [ ] SMS verification (Twilio)
- [ ] Payment integration (rental deposit)

---

## 🤝 Contributing

PRs welcome! Open an issue first to discuss what you'd like to change.

---

## 📄 License

MIT
