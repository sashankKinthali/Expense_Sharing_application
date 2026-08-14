const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createUser,
    getUsers,
    deleteUser,
    updateUser,
    registerUser,
    loginUser,
    getDashboard,
    getProfile
} = require("../controllers/userController");

router.post("/register", registerUser);

router.post("/login", loginUser);

router.get("/profile", authMiddleware, getProfile);

// Note: createUser is kept for admin/testing use but is now auth-gated.
// Prefer /register for normal signups.
router.post("/", authMiddleware, createUser);

router.get("/", authMiddleware, getUsers);

router.delete("/:id", authMiddleware, deleteUser);

router.put("/:id", authMiddleware, updateUser);

router.get("/dashboard", authMiddleware, getDashboard);

module.exports = router;