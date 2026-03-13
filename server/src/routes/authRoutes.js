const express = require('express');

const User = require('../models/User');
const Booking = require('../models/Booking');
const auth = require('../middleware/auth');
const generateToken = require('../utils/generateToken');

const router = express.Router();

const normaliseShowPayload = (show) => ({
  id: show._id,
  movieTitle: show.movieTitle,
  movieId: show.movieId,
  posterUrl: show.posterUrl,
  rating: show.rating,
  theatreName: show.theatreName,
  showDate: show.showDate,
  showTime: show.showTime,
  price: show.price,
  premiumPrice: (show.price ?? 0) + (show.premiumPrice ?? 0),
});

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, age, sex, city, area, genrePrefs, languagePrefs } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    // Validate preference arrays if provided
    if ('genrePrefs' in req.body && (!Array.isArray(genrePrefs) || genrePrefs.length === 0)) {
      return res.status(400).json({ message: 'If genrePrefs is provided it must be a non-empty array' });
    }
    if ('languagePrefs' in req.body && (!Array.isArray(languagePrefs) || languagePrefs.length === 0)) {
      return res.status(400).json({ message: 'If languagePrefs is provided it must be a non-empty array' });
    }

    const user = await User.create({
      name,
      email,
      password,
      age: typeof age === 'number' ? age : undefined,
      sex: typeof sex === 'string' ? sex : undefined,
      city: typeof city === 'string' ? city : undefined,
      area: typeof area === 'string' ? area : undefined,
      genrePrefs: Array.isArray(genrePrefs) ? genrePrefs : undefined,
      languagePrefs: Array.isArray(languagePrefs) ? languagePrefs : undefined,
    });
    const token = generateToken(user._id);

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age ?? null,
        sex: user.sex ?? null,
        city: user.city ?? null,
        area: user.area ?? null,
        genrePrefs: user.genrePrefs ?? [],
        languagePrefs: user.languagePrefs ?? [],
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to register user', details: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age ?? null,
        sex: user.sex ?? null,
        city: user.city ?? null,
        area: user.area ?? null,
        genrePrefs: user.genrePrefs ?? [],
        languagePrefs: user.languagePrefs ?? [],
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to login', details: error.message });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
  const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const bookings = await Booking.find({ user: req.user.id })
      .populate('show')
      .sort({ bookedAt: -1 });

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age ?? null,
        sex: user.sex ?? null,
        city: user.city ?? null,
        area: user.area ?? null,
        genrePrefs: user.genrePrefs ?? [],
        languagePrefs: user.languagePrefs ?? [],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      bookings: bookings.map((booking) => ({
        id: booking._id,
        seats: booking.seats,
        totalPrice: booking.totalPrice,
        bookedAt: booking.bookedAt,
        show: booking.show ? normaliseShowPayload(booking.show) : null,
      })),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch user profile', details: error.message });
  }
});

// Update profile
router.patch('/me', auth, async (req, res) => {
  try {
    const allowed = ['name', 'age', 'sex', 'city', 'area', 'genrePrefs', 'languagePrefs'];
    const updates = {};
    for (const key of allowed) {
      if (key in req.body) {
        updates[key] = req.body[key];
      }
    }

    // Validate preference updates explicitly
    if ('genrePrefs' in updates && (!Array.isArray(updates.genrePrefs) || updates.genrePrefs.length === 0)) {
      return res.status(400).json({ message: 'If genrePrefs is provided it must be a non-empty array' });
    }
    if ('languagePrefs' in updates && (!Array.isArray(updates.languagePrefs) || updates.languagePrefs.length === 0)) {
      return res.status(400).json({ message: 'If languagePrefs is provided it must be a non-empty array' });
    }

    const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true }).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        age: user.age ?? null,
        sex: user.sex ?? null,
        city: user.city ?? null,
        area: user.area ?? null,
        genrePrefs: user.genrePrefs ?? [],
        languagePrefs: user.languagePrefs ?? [],
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update profile', details: error.message });
  }
});

module.exports = router;
