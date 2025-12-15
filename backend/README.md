# Portfolio Backend & Admin Panel

A secure backend server for handling contact form submissions with an admin panel for managing messages.

## Features

- 🔐 **Secure Authentication** - JWT-based admin authentication
- 📨 **Contact Form API** - Store form submissions in MongoDB
- 📊 **Admin Dashboard** - View statistics and manage messages
- 🔍 **Search & Filter** - Find messages quickly
- 📱 **Responsive Design** - Works on all devices
- 🛡️ **Security** - Rate limiting, helmet, and password hashing

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas for cloud access)
- npm or yarn

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` folder:

```env
# MongoDB Connection String
# For local: mongodb://localhost:27017/portfolio
# For Atlas: mongodb+srv://username:password@cluster.xxxxx.mongodb.net/portfolio
MONGODB_URI=mongodb://localhost:27017/portfolio

# JWT Secret (use a strong random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server Port
PORT=3000

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5500
```

### 3. MongoDB Atlas Setup (For Remote Access)

To access your database from anywhere (including MongoDB Compass):

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free cluster
3. Click "Connect" on your cluster
4. Add your IP address (or use `0.0.0.0/0` for access from anywhere)
5. Create a database user
6. Get your connection string and add it to `.env`

Example connection string:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority
```

### 4. Start the Server

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

The server will start at `http://localhost:3000`

### 5. Create Admin Account

1. Open the admin panel: `http://localhost:3000/admin`
2. Scroll down to "Quick Setup" section
3. Enter your desired username, email, and password
4. Click "Create Admin Account"
5. Now you can login with those credentials

## API Endpoints

### Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contact` | Submit contact form |
| POST | `/api/setup` | Create initial admin account (one-time) |

### Protected (Requires JWT Token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/verify` | Verify token |
| GET | `/api/admin/contacts` | Get all contacts |
| GET | `/api/admin/contacts/:id` | Get single contact |
| PATCH | `/api/admin/contacts/:id` | Update contact status/notes |
| DELETE | `/api/admin/contacts/:id` | Delete contact |
| GET | `/api/admin/stats` | Get dashboard statistics |
| PATCH | `/api/admin/password` | Change admin password |

## Security Features

1. **Password Hashing** - bcrypt with salt rounds
2. **JWT Authentication** - 24-hour token expiry
3. **Rate Limiting** - 100 requests per 15 minutes
4. **Helmet** - Security headers
5. **CORS** - Configured for your frontend domain
6. **Input Validation** - Email format and required fields

## Folder Structure

```
backend/
├── server.js        # Main server file
├── package.json     # Dependencies
├── .env            # Environment variables (create this)
└── .env.example    # Example environment file

admin/
├── index.html      # Admin panel HTML
├── admin.css       # Admin panel styles
└── admin.js        # Admin panel JavaScript
```

## Production Deployment

### Option 1: Traditional Hosting (VPS)

1. Set up Node.js on your server
2. Clone your repository
3. Configure environment variables
4. Use PM2 to keep the server running:
   ```bash
   npm install -g pm2
   pm2 start server.js --name portfolio-backend
   pm2 save
   pm2 startup
   ```

### Option 2: Platform as a Service

Deploy to platforms like:
- **Railway** - Easy MongoDB integration
- **Render** - Free tier available
- **Heroku** - Simple deployment
- **DigitalOcean App Platform**

### Environment Variables for Production

Remember to set:
- `MONGODB_URI` - Your production MongoDB connection string
- `JWT_SECRET` - A strong, unique secret key
- `FRONTEND_URL` - Your live website URL
- `PORT` - Usually set by the platform

## Troubleshooting

### "MongoDB connection error"
- Check if MongoDB is running locally
- Verify your connection string
- For Atlas, ensure your IP is whitelisted

### "Invalid credentials" on login
- Make sure you created an admin account via setup
- Check username/password spelling

### CORS errors
- Update `FRONTEND_URL` in `.env` to match your frontend domain
- For development, include `http://localhost:5500` or your live server port

## License

MIT License - Feel free to use and modify for your projects!
