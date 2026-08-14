const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createExpense,
  getExpenses,
  getBalances,
} = require("../controllers/expenseController");

router.post("/", authMiddleware, createExpense);

router.get("/", authMiddleware, getExpenses);

router.get("/balances", authMiddleware, getBalances);

module.exports = router;