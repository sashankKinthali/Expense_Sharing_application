const User = require("../models/User");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Create User
const createUser = async (req, res) => {
  try {
    const { name, email, password, ...rest } = req.body;

    if (!password) {
      return res.status(400).json({
        message: "Password is required",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      ...rest,
    });

    const userData = await User.findById(user._id).select("-password");

    res.status(201).json(userData);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Get All Users
const getUsers = async (req, res) => {
  try {

    const users = await User.find().select("-password");

    res.status(200).json(users);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Delete User
const deleteUser = async (req, res) => {
  try {

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "User deleted successfully",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Update User
const updateUser = async (req, res) => {
  try {

    const updates = { ...req.body };

    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Register User
const registerUser = async (req, res) => {
  try {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const userData = await User.findById(user._id).select("-password");

    res.status(201).json({
      token,
      user: userData,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Login User
const loginUser = async (req, res) => {
  try {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const userData = await User.findById(user._id).select("-password");

    res.status(200).json({
      token,
      user: userData,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

// Dashboard
const getDashboard = async (req, res) => {
  try {

    const userId = req.user.id;

    // Expenses involving logged-in user
    const expenses = await Expense.find({
      participants: userId,
    });

    // Settlements paid by user
    const paidSettlements = await Settlement.find({
      from: userId,
    });

    // Settlements received by user
    const receivedSettlements = await Settlement.find({
      to: userId,
    });

    let totalSpent = 0;

    expenses.forEach((expense) => {

      if (
        expense.paidBy.toString() === userId
      ) {
        totalSpent += expense.amount;
      }

    });

    const totalPaid = paidSettlements.reduce(
      (acc, curr) => acc + curr.amount,
      0
    );

    const totalReceived = receivedSettlements.reduce(
      (acc, curr) => acc + curr.amount,
      0
    );

    res.status(200).json({
      success: true,

      dashboard: {
        totalExpenses: expenses.length,
        totalSpent,
        totalPaid,
        totalReceived,
      },
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

// Profile (current logged-in user)
const getProfile = async (req, res) => {
  try {

    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      user,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

module.exports = {
  createUser,
  getUsers,
  deleteUser,
  updateUser,
  registerUser,
  loginUser,
  getDashboard,
  getProfile,
};