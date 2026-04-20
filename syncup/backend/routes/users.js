const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// ─── GET /api/users/profile ───────────────────────────────────────────────────
router.get('/profile', (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    energyPreference: req.user.energyPreference,
    createdAt: req.user.createdAt,
  });
});

// ─── PUT /api/users/profile ───────────────────────────────────────────────────
// Update name and / or energy preference
router.put('/profile', async (req, res) => {
  try {
    const { name, energyPreference } = req.body;

    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (energyPreference) user.energyPreference = energyPreference;

    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      energyPreference: user.energyPreference,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
