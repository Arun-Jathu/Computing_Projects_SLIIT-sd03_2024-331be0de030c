import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../Models/user.js';
import nodemailer from 'nodemailer';
import multer from 'multer';

const router = express.Router();
const SECRET_KEY = process.env.KEY || 'your_secret_key';

// User Signup Route
router.post('/signup', async (req, res) => {
  const { username, firstName, lastName, email, school, role, bio, password } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      username,
      firstName,
      lastName,
      email,
      school,
      role,
      bio,
      password: hashedPassword,
    });

    // Save user to database
    await newUser.save();

    // Respond with success message
    return res.json({ status: true, message: "User registered successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred during signup" });
  }
});

// User Login Route
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Validate password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    // Generate JWT token
    const token = jwt.sign({ 
      UserId: user._id
    }, SECRET_KEY, { expiresIn: '1h' });

    // Set token as HTTP-only cookie
    res.cookie('token', token, { httpOnly: true, maxAge: 3600000 });

    // Respond with success message
    return res.json({ 
      status: true, 
      message: "Login successful",
      role: user.role 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred during login" });
  }
});

// Forgot Password Route
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: "User Not Registered" });
    }

    const token = jwt.sign({ id: user._id }, SECRET_KEY, { expiresIn: '5m' });

    var transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'quizmasterresetp@gmail.com',
        pass: 'wejs twpn zzir yiky'
      },
      tls: {
        rejectUnauthorized: false
      }
    });
    
    var mailOptions = {
      from: 'quizmasterresetp@gmail.com',
      to: email,
      subject: 'Reset Password',
      text: 'http://localhost:5173/resetPassword/${token}'
    };
    
    transporter.sendMail(mailOptions, function(error, info){
      if (error) {
        console.error("Error sending email: ", error);
        return res.json({ message: "Error sending email " });
      } else {
        return res.json({ status: true, message: "Email sent" });
      }
    });
  } catch (err) {
    console.log(err);
  }
});

// Reset Password Route
router.post('/reset-password/:token', async (req, res) => {
  const token = req.params.token;
  const { password } = req.body;

  try {
    const decoded = await jwt.verify(token, SECRET_KEY);
    const id = decoded.id;
    const hashPassword = await bcrypt.hash(password, 10);
    await User.findByIdAndUpdate(id, { password: hashPassword });
    return res.json({ status: true, message: "Password Updated" });
  } catch (err) {
    return res.json({ status: false, message: "Invalid token" });
  }
});

// Get User Info Route
router.get('/info', async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const user = await User.findById(decoded.UserId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    return res.json({ username: user.username });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred" });
  }
});

// User Logout Route
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  return res.json({ status: true, message: "Logout successful" });
});

// Get User Info Route with more details
// Get User Info Route with more details
router.get('/infos', async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const user = await User.findById(decoded.UserId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      school: user.school,
      bio: user.bio,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred" });
  }
});


// Update User Settings Route
router.put('/update-settings', async (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const userId = decoded.UserId;

    const { username, firstName, lastName, email, school, bio} = req.body;

    const updatedUser = await User.findByIdAndUpdate(userId, {
      username,
      firstName,
      lastName,
      email,
      school,
      bio,
    }, { new: true });

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({ 
      status: true, 
      message: "Profile updated successfully",
      user: updatedUser 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred while updating settings" });
  }
});

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'uploads/'); // Folder where uploaded files will be saved
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + path.extname(file.originalname)); // Filename format
    }
  })
});

export { router as UserRouter };