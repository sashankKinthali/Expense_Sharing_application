const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");

exports.createExpense = async (req, res) => {
  try {
    const { title, amount, participants } = req.body;

    const paidBy = req.user.id;

    if (!participants || participants.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Participants are required",
      });
    }

    const splitAmount = amount / participants.length;

    const splits = participants.map((participant) => ({
      user: participant,
      amount: splitAmount,
    }));

    const expense = await Expense.create({
      title,
      amount,
      paidBy,
      participants,
      splitAmount,
      splits,
    });

    res.status(201).json({
      success: true,
      expense,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getExpenses = async (req, res) => {
  try {

    const expenses = await Expense.find({
      participants: req.user.id,
    })
      .populate("paidBy")
      .populate("participants")
      .populate("splits.user");

    res.status(200).json({
      success: true,
      expenses,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

exports.getBalances = async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate("paidBy")
      .populate("participants");

    // Net amount owed per (fromId -> toId) pair, so the same two people
    // owing each other across multiple expenses collapses into one balance.
    const net = {};

    expenses.forEach((expense) => {
      const splitAmount = expense.splitAmount;

      expense.participants.forEach((participant) => {
        // skip payer
        if (
          participant._id.toString() !==
          expense.paidBy._id.toString()
        ) {
          const key = `${participant._id}_${expense.paidBy._id}`;

          if (!net[key]) {
            net[key] = {
              fromId: participant._id.toString(),
              from: participant.name,
              toId: expense.paidBy._id.toString(),
              to: expense.paidBy.name,
              amount: 0,
            };
          }

          net[key].amount += splitAmount;
        }
      });
    });

    // Subtract completed settlements so paying down a balance actually
    // reduces what's shown as owed.
    const settlements = await Settlement.find({ status: "completed" });

    settlements.forEach((settlement) => {
      const key = `${settlement.from}_${settlement.to}`;

      if (net[key]) {
        net[key].amount -= settlement.amount;
      }
    });

    const balances = Object.values(net)
      .map((b) => ({
        ...b,
        amount: Math.round(b.amount * 100) / 100,
      }))
      // Drop pairs that are fully settled (or overpaid/rounding noise near zero)
      .filter((b) => b.amount > 0.01);

    res.status(200).json({
      success: true,
      balances,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};