const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createSettlement,
} = require("../controllers/settlementController");

router.post("/", authMiddleware, createSettlement);

module.exports = router;