const Transaction = require('../models/Transaction');

exports.getSummary = async (req, res) => {
  try {
    const txns = await Transaction.find({ isDeleted: false });

    const totalIncome  = txns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = txns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const netBalance   = totalIncome - totalExpense;

    // Category-wise totals
    const categoryTotals = {};
    txns.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    // Recent 5 transactions
    const recent = await Transaction.find({ isDeleted: false }).sort({ date: -1 }).limit(5);

    res.json({ totalIncome, totalExpense, netBalance, categoryTotals, recent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getMonthlyTrends = async (req, res) => {
  try {
    const trends = await Transaction.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: {
            year:  { $year: '$date' },
            month: { $month: '$date' },
            type:  '$type'
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json(trends);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};