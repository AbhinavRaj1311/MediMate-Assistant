const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { logActivity } = require("../services/activityLogService");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password, age, gender } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error("Name, email, and password are required");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      res.status(400);
      throw new Error("User already exists");
    }

    const user = await User.create({
      name,
      email,
      password,
      age: age ?? null,
      gender: gender ?? null,
    });

    await logActivity({
      actor: user._id,
      action: "user_registered",
      targetUser: user._id,
      metadata: { role: user.role },
    });

    res.status(201).json({
      message: "Registration successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        age: user.age,
        gender: user.gender,
        specialization: user.specialization,
        experience: user.experience,
        doctorStatus: user.doctorStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Email and password are required");
    }

    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid credentials");
    }

    if (user.role === "doctor" && user.doctorStatus !== "approved") {
      res.status(403);
      throw new Error("Doctor account is pending super admin approval");
    }

    await logActivity({
      actor: user._id,
      action: "user_login",
      targetUser: user._id,
      metadata: { role: user.role },
    });

    res.status(200).json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        age: user.age,
        gender: user.gender,
        specialization: user.specialization,
        experience: user.experience,
        doctorStatus: user.doctorStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login };
