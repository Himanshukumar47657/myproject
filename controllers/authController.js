const User = require('../models/User');

// Login / Register user (phone-based)
exports.login = async (req, res) => {
  try {
    const { username, phone } = req.body;

    if (!username || !phone) {
      return res.status(400).json({ success: false, message: 'Name and phone are required' });
    }

    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit phone number' });
    }

    // Find or create user
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ username, phone });
    } else {
      // Update name if changed
      user.username = username;
      await user.save();
    }

    req.session.user = {
      _id: user._id,
      username: user.username,
      phone: user.phone
    };

    return res.json({ success: true, user: { username: user.username, phone: user.phone } });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Logout
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
};

// Check auth status
exports.status = (req, res) => {
  if (req.session.user) {
    res.json({ isLoggedIn: true, user: req.session.user });
  } else {
    res.json({ isLoggedIn: false });
  }
};
