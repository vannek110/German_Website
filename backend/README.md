# German Learning LMS & Flashcard Platform - Backend

Backend API for a comprehensive German Learning Management System with integrated Flashcard and Spaced Repetition features.

## 🚀 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (Access Token + Refresh Token)
- **Security:** Helmet, CORS, Rate Limiting, HPP, Mongo Sanitize

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files (database, etc.)
│   ├── controllers/     # Route controllers (business logic)
│   ├── models/          # Mongoose models (database schemas)
│   ├── routes/          # API routes
│   ├── services/        # Business logic services
│   ├── middlewares/     # Custom middlewares (auth, error handling, etc.)
│   ├── utils/           # Utility functions and helpers
│   ├── app.ts           # Express app configuration
│   └── server.ts        # Server entry point
├── dist/                # Compiled JavaScript output
├── .env                 # Environment variables (not in git)
├── .env.example         # Environment variables template
├── tsconfig.json        # TypeScript configuration
├── nodemon.json         # Nodemon configuration
└── package.json         # Dependencies and scripts
```

## 🛠️ Installation

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Steps

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Then edit `.env` with your configuration:
   - MongoDB connection string
   - JWT secrets
   - Port number
   - CORS origins
   - Payment gateway credentials (VNPay, Momo)
   - Email configuration
   - File upload credentials (Cloudinary/S3)

4. **Start MongoDB**
   
   Make sure MongoDB is running locally or configure cloud MongoDB URI

## 🚦 Running the Application

### Development Mode (with hot reload)
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

Or build and start:
```bash
npm run prod
```

### Watch TypeScript Compilation
```bash
npm run build:watch
```

## 📡 API Endpoints

The API is divided into three main sections:

### 1. Authentication (`/api/auth`)
- User registration, login, logout
- Email verification
- Password reset
- Token refresh

### 2. Client API (`/api/client`)
- User profile management
- Course browsing and enrollment
- Learning progress tracking
- Flashcard study sessions (Spaced Repetition)
- Cart and order management
- Payment processing

### 3. Admin API (`/api/admin`)
- Dashboard statistics
- Course and content management
- Flashcard deck management
- User management
- Order processing
- CMS and marketing tools

Full API specification available in `../API_System_Spec.md`

## 🗄️ Database Models

Key MongoDB collections:

- **User** - User accounts with gamification (coins, streaks)
- **Course** - Course content with sections and lessons
- **Enrollment** - Student course progress tracking
- **Deck** - Flashcard decks
- **Card** - Individual flashcards
- **CardProgress** - User's learning progress (SM-2 algorithm)
- **Order** - Purchase orders and payment tracking

Full schema details in `../TECH_SPECS.md`

## 🔒 Security Features

- **Helmet** - Sets security HTTP headers
- **CORS** - Configured for specific origins
- **Rate Limiting** - Prevents brute-force attacks
- **Mongo Sanitize** - Prevents NoSQL injection
- **HPP** - Prevents HTTP parameter pollution
- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt for password security

## 🛠️ Error Handling

The application uses centralized error handling:

- **AppError** - Custom error class with status codes
- **catchAsync** - Wrapper for async route handlers
- **globalErrorHandler** - Central error processing middleware

Different error responses for development and production environments.

## 📝 Environment Variables

Key environment variables (see `.env.example` for complete list):

```env
NODE_ENV=development
PORT=8086
MONGODB_URI=mongodb://localhost:27017/german-lms
JWT_ACCESS_SECRET=your_secret
JWT_REFRESH_SECRET=your_secret
CLIENT_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001
```

## 🧪 Testing

```bash
npm test
```

(Tests to be implemented)

## 📦 Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Start production server
- `npm run prod` - Build and start production
- `npm run build:watch` - Watch mode for TypeScript compilation
- `npm run clean` - Clean dist folder

## 🤝 Contributing

1. Follow TypeScript best practices
2. Use ESLint and Prettier for code formatting
3. Write meaningful commit messages
4. Test your changes before committing

## 📄 License

ISC

## 🔗 Related Documentation

- [Technical Specifications](../TECH_SPECS.md)
- [API System Specification](../API_System_Spec.md)
- [Continuity Ledger](../.agent/CONTINUITY.md)

---

**Status:** 🟢 Backend initialized and ready for development

**Next Steps:**
1. Implement authentication system
2. Create database models
3. Build API routes and controllers
4. Implement Spaced Repetition algorithm (SM-2)
5. Set up payment gateway integration
