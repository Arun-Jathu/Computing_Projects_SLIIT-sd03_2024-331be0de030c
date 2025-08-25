import jwt from 'jsonwebtoken';
import User from '../Models/user.js'; // Ensure the correct path to your User model

const SECRET_KEY = process.env.KEY || 'your_secret_key';

export const authenticateUser = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Invalid token" });
  }
};

export const checkTeacherRole = (req, res, next) => {
  if (req.user.role !== 'Teacher') {
    return res.status(403).json({ message: "Forbidden: Requires Teacher role" });
  }
  next();
};
