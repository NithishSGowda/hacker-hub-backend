const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const cors = require('cors');

const app = express();
const port = 3000;

// Configure CORS (Allows frontend to talk to backend during development)
app.use(cors()); 

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/hackerhub')
  .then(() => console.log('Connected to MongoDB!'))
  .catch(err => console.error('Could not connect to MongoDB:', err));

// Define Schemas
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  bio: { type: String, default: 'This user has not set a bio yet.' },
  profilePic: { type: String, default: 'https://via.placeholder.com/150' }
});
const User = mongoose.model('User', userSchema);

const walkthroughSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, default: Date.now }
});
const Walkthrough = mongoose.model('Walkthrough', walkthroughSchema);

const labSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    difficulty: { type: String, required: true },
    tags: [String],
    instructions: { type: String } // Added for lab instructions
});
const Lab = mongoose.model('Lab', labSchema);

const commentSchema = new mongoose.Schema({
    text: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    walkthrough: { type: mongoose.Schema.Types.ObjectId, ref: 'Walkthrough', required: true },
    date: { type: Date, default: Date.now }
});
const Comment = mongoose.model('Comment', commentSchema);

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, req.user.id + '-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Middleware to parse JSON and URL-encoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files, including the 'uploads' folder
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads'))); 

// Authentication Middleware
const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '') || req.headers['x-auth-token'];
    
    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied.' });
    }
    
    try {
        const decoded = jwt.verify(token, 'supersecretkey');
        req.user = decoded.user;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Token is not valid.' });
    }
};

// --- API ENDPOINTS ---

// Signup and Login
app.post('/api/signup', async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required.' });
    }
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new User({
            username, email, password: hashedPassword
        });
        await newUser.save();
        res.status(201).json({ message: 'User registered successfully!' });
    } catch (err) {
        res.status(400).json({ message: 'Error: ' + err.message });
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
    }
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials.' });
        }
        const payload = { user: { id: user.id } };
        const token = jwt.sign(payload, 'supersecretkey', { expiresIn: '1h' }); 
        res.status(200).json({ message: 'Login successful!', token });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

// Profile Management
app.get('/api/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        const walkthroughs = await Walkthrough.find({ author: req.user.id })
            .sort({ date: -1 })
            .populate('author', 'username');
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }
        res.json({ user, walkthroughs });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

app.put('/api/profile', authMiddleware, async (req, res) => {
    try {
        const { username, bio } = req.body;
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { username, bio },
            { new: true }
        ).select('-password');
        res.json(updatedUser);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

// New: Profile Picture Upload
app.put('/api/profile/picture', authMiddleware, upload.single('profilePic'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded.' });
        }
        const filePath = '/uploads/' + req.file.filename;

        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { profilePic: filePath },
            { new: true }
        ).select('-password');

        res.json({ message: 'Profile picture updated successfully!', user: updatedUser });

    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

// Lab Provisioning
app.post('/api/labs/:id/start', authMiddleware, async (req, res) => {
    try {
        const labId = req.params.id;
        const userId = req.user.id;
        
        // Placeholder for real lab environment provisioning logic
        const sessionId = `${labId}-${userId}-${Date.now()}`;
        const externalUrl = `http://temp-lab-server.com/session/${sessionId}`;

        console.log(`User ${userId} requested to start lab ${labId}. Simulating launch...`);
        
        res.status(200).json({ 
            message: 'Lab environment is launching. You will be redirected shortly.', 
            sessionId: sessionId,
            labUrl: externalUrl
        });

    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

// Walkthroughs and Labs GET/POST
app.post('/api/walkthroughs', authMiddleware, async (req, res) => {
    const { title, content } = req.body;
    try {
        const newWalkthrough = new Walkthrough({
            title, content, author: req.user.id
        });
        await newWalkthrough.save();
        res.status(201).json({ message: 'Walkthrough submitted successfully!' });
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

app.get('/api/walkthroughs/:id', async (req, res) => {
    try {
        const walkthrough = await Walkthrough.findById(req.params.id)
            .populate('author', 'username');
        if (!walkthrough) {
            return res.status(404).json({ message: 'Walkthrough not found.' });
        }
        res.json(walkthrough);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

app.get('/api/walkthroughs', async (req, res) => {
    try {
        const walkthroughs = await Walkthrough.find()
            .populate('author', 'username'); 
        res.json(walkthroughs);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

app.get('/api/labs/:id', async (req, res) => {
    try {
        const lab = await Lab.findById(req.params.id);
        if (!lab) {
            return res.status(404).json({ message: 'Lab not found.' });
        }
        res.json(lab);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

app.get('/api/labs', async (req, res) => {
    try {
        const labs = await Lab.find();
        res.json(labs);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

// Search and Hall of Fame (Aggregated Data)
app.get('/api/search', async (req, res) => {
    try {
        const { query } = req.query;
        if (!query) {
            return res.status(400).json({ message: 'Search query is required.' });
        }
        const searchRegex = new RegExp(query, 'i');
        const walkthroughs = await Walkthrough.find({
            $or: [{ title: searchRegex }, { content: searchRegex }]
        }).populate('author', 'username');

        const labs = await Lab.find({
            $or: [{ title: searchRegex }, { description: searchRegex }, { tags: searchRegex }]
        });
        res.json({ walkthroughs, labs });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

app.get('/api/hall-of-fame', async (req, res) => {
    try {
        const topUsers = await User.aggregate([
            {
                $lookup: { from: 'walkthroughs', localField: '_id', foreignField: 'author', as: 'authoredWalkthroughs' }
            },
            {
                $project: { username: 1, walkthroughCount: { $size: '$authoredWalkthroughs' } }
            },
            { $sort: { walkthroughCount: -1 } },
            { $limit: 10 }
        ]);
        res.json(topUsers);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

// Comments
app.post('/api/walkthroughs/:id/comments', authMiddleware, async (req, res) => {
    try {
        const { text } = req.body;
        const { id } = req.params;

        const newComment = new Comment({ text, author: req.user.id, walkthrough: id });
        await newComment.save();
        res.status(201).json({ message: 'Comment submitted successfully!' });
    } catch (err) {
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
});

app.get('/api/walkthroughs/:id/comments', async (req, res) => {
    try {
        const { id } = req.params;
        const comments = await Comment.find({ walkthrough: id })
            .populate('author', 'username')
            .sort({ date: -1 });
        res.json(comments);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

// Utility Routes
app.get('/api/latest-walkthroughs', async (req, res) => {
    try {
        const walkthroughs = await Walkthrough.find()
            .sort({ date: -1 })
            .limit(3)
            .populate('author', 'username'); 
        res.json(walkthroughs);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

app.get('/api/latest-labs', async (req, res) => {
    try {
        const labs = await Lab.find()
            .sort({ _id: -1 })
            .limit(3);         
        res.json(labs);
    } catch (err) {
        res.status(500).json({ message: 'Server error.' });
    }
});

// Fallback route
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});