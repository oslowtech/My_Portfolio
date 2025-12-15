/**
 * Portfolio Backend Server
 * Handles contact form submissions and admin panel
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
    contentSecurityPolicy: false, // Allow inline scripts for admin panel
    crossOriginEmbedderPolicy: false
}));

// CORS configuration
const allowedOrigins = [
    'http://localhost:5500',
    'http://127.0.0.1:5500',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://myportfolio-production-672f.up.railway.app',
    'https://oslowtech.github.io',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function(origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        } else {
            callback(null, true); // Allow all origins in development
        }
    },
    credentials: true
}));

app.use(express.json());

// Serve static files
app.use('/admin', express.static(path.join(__dirname, '../admin')));
app.use(express.static(path.join(__dirname, '../')));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/portfolio';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// Schemas
const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String },
    message: { type: String, required: true },
    status: { type: String, enum: ['new', 'read', 'responded', 'archived'], default: 'new' },
    notes: { type: String },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const adminSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    lastLogin: { type: Date }
});

const Contact = mongoose.model('Contact', contactSchema);
const Admin = mongoose.model('Admin', adminSchema);

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        req.admin = verified;
        next();
    } catch (err) {
        res.status(403).json({ error: 'Invalid or expired token.' });
    }
};

// ============================================
// PUBLIC ROUTES
// ============================================

// Submit contact form
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        // Validation
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Name, email, and message are required.' });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format.' });
        }

        const contact = new Contact({
            name,
            email,
            subject: subject || 'No Subject',
            message
        });

        await contact.save();

        res.status(201).json({ 
            message: 'Message sent successfully!',
            id: contact._id 
        });
    } catch (err) {
        console.error('Contact submission error:', err);
        res.status(500).json({ error: 'Failed to send message. Please try again.' });
    }
});

// ============================================
// ADMIN AUTHENTICATION ROUTES
// ============================================

// Admin login
app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required.' });
        }

        const admin = await Admin.findOne({ username });
        if (!admin) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        const validPassword = await bcrypt.compare(password, admin.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        // Update last login
        admin.lastLogin = new Date();
        await admin.save();

        // Create JWT token
        const token = jwt.sign(
            { id: admin._id, username: admin.username },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({ 
            message: 'Login successful',
            token,
            admin: { username: admin.username, email: admin.email }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Login failed. Please try again.' });
    }
});

// Verify token
app.get('/api/admin/verify', authenticateToken, (req, res) => {
    res.json({ valid: true, admin: req.admin });
});

// ============================================
// PROTECTED ADMIN ROUTES
// ============================================

// Get all contacts
app.get('/api/admin/contacts', authenticateToken, async (req, res) => {
    try {
        const { status, search, page = 1, limit = 20 } = req.query;
        
        let query = {};
        
        if (status && status !== 'all') {
            query.status = status;
        }
        
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { subject: { $regex: search, $options: 'i' } },
                { message: { $regex: search, $options: 'i' } }
            ];
        }

        const total = await Contact.countDocuments(query);
        const contacts = await Contact.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json({
            contacts,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (err) {
        console.error('Get contacts error:', err);
        res.status(500).json({ error: 'Failed to fetch contacts.' });
    }
});

// Get single contact
app.get('/api/admin/contacts/:id', authenticateToken, async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);
        if (!contact) {
            return res.status(404).json({ error: 'Contact not found.' });
        }
        res.json(contact);
    } catch (err) {
        console.error('Get contact error:', err);
        res.status(500).json({ error: 'Failed to fetch contact.' });
    }
});

// Update contact status/notes
app.patch('/api/admin/contacts/:id', authenticateToken, async (req, res) => {
    try {
        const { status, notes } = req.body;
        const updateData = { updatedAt: new Date() };
        
        if (status) updateData.status = status;
        if (notes !== undefined) updateData.notes = notes;

        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        if (!contact) {
            return res.status(404).json({ error: 'Contact not found.' });
        }

        res.json({ message: 'Contact updated successfully', contact });
    } catch (err) {
        console.error('Update contact error:', err);
        res.status(500).json({ error: 'Failed to update contact.' });
    }
});

// Delete contact
app.delete('/api/admin/contacts/:id', authenticateToken, async (req, res) => {
    try {
        const contact = await Contact.findByIdAndDelete(req.params.id);
        if (!contact) {
            return res.status(404).json({ error: 'Contact not found.' });
        }
        res.json({ message: 'Contact deleted successfully' });
    } catch (err) {
        console.error('Delete contact error:', err);
        res.status(500).json({ error: 'Failed to delete contact.' });
    }
});

// Get dashboard stats
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
    try {
        const totalContacts = await Contact.countDocuments();
        const newContacts = await Contact.countDocuments({ status: 'new' });
        const readContacts = await Contact.countDocuments({ status: 'read' });
        const respondedContacts = await Contact.countDocuments({ status: 'responded' });
        const archivedContacts = await Contact.countDocuments({ status: 'archived' });

        // Get contacts from last 7 days
        const lastWeek = new Date();
        lastWeek.setDate(lastWeek.getDate() - 7);
        const recentContacts = await Contact.countDocuments({ 
            createdAt: { $gte: lastWeek } 
        });

        res.json({
            total: totalContacts,
            new: newContacts,
            read: readContacts,
            responded: respondedContacts,
            archived: archivedContacts,
            lastWeek: recentContacts
        });
    } catch (err) {
        console.error('Get stats error:', err);
        res.status(500).json({ error: 'Failed to fetch statistics.' });
    }
});

// Change admin password
app.patch('/api/admin/password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current and new password are required.' });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ error: 'New password must be at least 8 characters.' });
        }

        const admin = await Admin.findById(req.admin.id);
        const validPassword = await bcrypt.compare(currentPassword, admin.password);
        
        if (!validPassword) {
            return res.status(401).json({ error: 'Current password is incorrect.' });
        }

        const salt = await bcrypt.genSalt(10);
        admin.password = await bcrypt.hash(newPassword, salt);
        await admin.save();

        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        console.error('Change password error:', err);
        res.status(500).json({ error: 'Failed to change password.' });
    }
});

// ============================================
// SETUP ROUTE (Run once to create admin)
// ============================================

app.post('/api/setup', async (req, res) => {
    try {
        console.log('Setup endpoint called with:', { username: req.body.username, email: req.body.email });
        
        // Check if admin already exists
        const existingAdmin = await Admin.findOne();
        console.log('Existing admin check:', existingAdmin ? 'Admin exists' : 'No admin found');
        
        if (existingAdmin) {
            return res.status(400).json({ error: 'Admin already exists. Use login instead.' });
        }

        const { username, password, email } = req.body;

        if (!username || !password || !email) {
            return res.status(400).json({ error: 'Username, password, and email are required.' });
        }

        if (password.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters.' });
        }

        console.log('Hashing password...');
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        console.log('Creating admin document...');
        const admin = new Admin({
            username,
            password: hashedPassword,
            email
        });

        console.log('Saving admin to database...');
        await admin.save();
        console.log('Admin created successfully!');

        res.status(201).json({ message: 'Admin account created successfully. You can now login.' });
    } catch (err) {
        console.error('Setup error:', err);
        console.error('Error stack:', err.stack);
        console.error('Error message:', err.message);
        res.status(500).json({ error: 'Failed to create admin account.', details: err.message });
    }
});

// Serve admin panel
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../admin/index.html'));
});

app.get('/admin/*', (req, res) => {
    res.sendFile(path.join(__dirname, '../admin/index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`
🚀 Portfolio Backend Server Running
================================
📍 Server: http://localhost:${PORT}
📍 Admin Panel: http://localhost:${PORT}/admin
📍 MongoDB: ${MONGODB_URI}
================================
    `);
});

module.exports = app;
