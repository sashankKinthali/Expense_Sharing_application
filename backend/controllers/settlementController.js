const Settlement = require("../models/Settlement");

exports.createSettlement = async (req, res) => {
  try {

    const { to, amount, expense } = req.body;

    if (!to || !amount) {
      return res.status(400).json({
        success: false,
        message: "Recipient and amount are required",
      });
    }

    if (to === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Cannot settle a balance with yourself",
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be greater than zero",
      });
    }

    const settlement = await Settlement.create({
      from: req.user.id,
      to,
      amount,
      expense,
    });

    res.status(201).json({
      success: true,
      settlement,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};