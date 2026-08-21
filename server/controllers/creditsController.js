const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');

exports.getCreditBalance = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    return res.json({ credits: user.credits });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getCreditHistory = async (req, res) => {
  try {
    const transactions = await CreditTransaction.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });

    return res.json({ transactions });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.addCredits = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0 || !Number.isInteger(amount)) {
      return res.status(400).json({ error: 'A valid positive integer amount is required.' });
    }

    const user = await User.findByPk(req.user.id);
    user.credits += amount;
    await user.save();

    await CreditTransaction.create({
      userId: user.id,
      amount,
      type: 'credit',
      description: `Purchased ${amount} credits.`,
    });

    return res.json({ message: `${amount} credits added.`, credits: user.credits });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
