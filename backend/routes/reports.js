const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

router.use(protect);

// ── GET /api/reports/daily ────────────────────────────────────────────────────
// Query: ?date=2024-01-15  (defaults to today)
router.get('/daily', async (req, res) => {
  try {
    const dateStr = req.query.date || new Date().toISOString().split('T')[0];
    const start   = new Date(dateStr);
    const end     = new Date(dateStr);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    const sales = await Sale.find({
      owner:    req.user._id,
      saleDate: { $gte: start, $lte: end },
    });

    // Aggregate
    let totalRevenue = 0;
    let totalCost    = 0;
    let totalProfit  = 0;
    const productMap = {};

    sales.forEach((sale) => {
      totalRevenue += sale.totalRevenue;
      totalCost    += sale.totalCost;
      totalProfit  += sale.totalProfit;

      sale.items.forEach((item) => {
        const key = item.productName;
        if (!productMap[key]) {
          productMap[key] = { name: key, quantitySold: 0, revenue: 0, profit: 0 };
        }
        productMap[key].quantitySold += item.quantity;
        productMap[key].revenue      += item.totalRevenue;
        productMap[key].profit       += item.profit;
      });
    });

    const productList = Object.values(productMap).sort((a, b) => b.quantitySold - a.quantitySold);
    const mostSelling  = productList[0] || null;
    const leastSelling = productList[productList.length - 1] || null;

    // Hourly breakdown
    const hourlyData = Array.from({ length: 24 }, (_, h) => ({ hour: h, revenue: 0, transactions: 0 }));
    sales.forEach((sale) => {
      const h = new Date(sale.saleDate).getHours();
      hourlyData[h].revenue      += sale.totalRevenue;
      hourlyData[h].transactions += 1;
    });

    res.json({
      success: true,
      date:           dateStr,
      totalTransactions: sales.length,
      totalRevenue,
      totalCost,
      totalProfit,
      profitMargin: totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(2) : 0,
      mostSelling,
      leastSelling,
      productBreakdown: productList,
      hourlyData: hourlyData.filter((h) => h.transactions > 0),
    });
  } catch (err) {
    console.error('Report error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ── GET /api/reports/weekly ───────────────────────────────────────────────────
router.get('/weekly', async (req, res) => {
  try {
    const end   = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    const sales = await Sale.find({ owner: req.user._id, saleDate: { $gte: start, $lte: end } });

    // Build daily summary for last 7 days
    const dayMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dayMap[key] = { date: key, revenue: 0, profit: 0, transactions: 0 };
    }

    sales.forEach((sale) => {
      const key = new Date(sale.saleDate).toISOString().split('T')[0];
      if (dayMap[key]) {
        dayMap[key].revenue      += sale.totalRevenue;
        dayMap[key].profit       += sale.totalProfit;
        dayMap[key].transactions += 1;
      }
    });

    const totalRevenue = sales.reduce((s, x) => s + x.totalRevenue, 0);
    const totalProfit  = sales.reduce((s, x) => s + x.totalProfit, 0);

    res.json({
      success: true,
      totalRevenue,
      totalProfit,
      totalTransactions: sales.length,
      dailyBreakdown: Object.values(dayMap),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ── GET /api/reports/summary ──────────────────────────────────────────────────
router.get('/summary', async (req, res) => {
  try {
    const [totalProducts, lowStockProducts, todaySales] = await Promise.all([
      Product.countDocuments({ owner: req.user._id, isActive: true }),
      Product.countDocuments({
        owner: req.user._id,
        isActive: true,
        $expr: { $lte: ['$quantity', '$minQuantity'] },
      }),
      Sale.find({
        owner:    req.user._id,
        saleDate: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
          $lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      }),
    ]);

    const todayRevenue = todaySales.reduce((s, x) => s + x.totalRevenue, 0);
    const todayProfit  = todaySales.reduce((s, x) => s + x.totalProfit, 0);

    res.json({
      success: true,
      totalProducts,
      lowStockProducts,
      todayTransactions: todaySales.length,
      todayRevenue,
      todayProfit,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
