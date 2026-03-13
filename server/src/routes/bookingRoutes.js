const express = require('express');

const Booking = require('../models/Booking');
const Show = require('../models/Show');
const auth = require('../middleware/auth');
const buildSeatLayout = require('../utils/seatLayout');

const router = express.Router();

const toSeatArray = (seats) => (Array.isArray(seats) ? seats : []);

const buildLayoutForShow = (show, seatsBookedOverride) =>
  buildSeatLayout({
    rows: show.rows,
    seatsPerRow: show.seatsPerRow,
    seatsBooked: toSeatArray(seatsBookedOverride ?? show.seatsBooked),
    premiumRows: show.premiumRows ?? 0,
    seatLayoutTemplate: show.seatLayoutTemplate,
    basePrice: show.price ?? 0,
    premiumPrice: show.premiumPrice ?? 0,
  });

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

const calculateTotalPrice = (seats, seatMap, fallbackPrice) =>
  seats.reduce((sum, seatNumber) => {
    const seat = seatMap.get(seatNumber);
    return sum + (seat ? seat.price : fallbackPrice);
  }, 0);

router.post('/', auth, async (req, res) => {
  try {
    const { showId, seats } = req.body;

    if (!showId || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'Show and at least one seat are required' });
    }

    const show = await Show.findById(showId);
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    const seatLayout = buildLayoutForShow(show);
    const seatMap = new Map(seatLayout.map((seat) => [seat.seatNumber, seat]));

    const invalidSeats = seats.filter((seat) => !seatMap.has(seat));
    if (invalidSeats.length > 0) {
      return res.status(400).json({ message: 'Invalid seat selection', details: invalidSeats });
    }

    const alreadyBooked = seats.filter((seat) => seatMap.get(seat)?.isBooked);
    if (alreadyBooked.length > 0) {
      return res.status(409).json({ message: 'Some seats are no longer available', seats: alreadyBooked });
    }

  show.seatsBooked = [...toSeatArray(show.seatsBooked), ...seats];
    await show.save();

  const totalPrice = calculateTotalPrice(seats, seatMap, show.price ?? 0);

    const booking = await Booking.create({
      user: req.user.id,
      show: show._id,
      seats,
      totalPrice,
    });

    return res.status(201).json({
      id: booking._id,
      seats: booking.seats,
      totalPrice: booking.totalPrice,
      bookedAt: booking.bookedAt,
      show: normaliseShowPayload(show),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to create booking', details: error.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('show')
      .sort({ bookedAt: -1 });

    return res.json(
      bookings.map((booking) => ({
        id: booking._id,
        seats: booking.seats,
        totalPrice: booking.totalPrice,
        bookedAt: booking.bookedAt,
        show: booking.show ? normaliseShowPayload(booking.show) : null,
      }))
    );
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch bookings', details: error.message });
  }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const { seats } = req.body;
    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: 'At least one seat is required' });
    }

    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const show = await Show.findById(booking.show);
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

  const remainingSeats = toSeatArray(show.seatsBooked).filter((seat) => !booking.seats.includes(seat));
    const seatLayout = buildLayoutForShow(show, remainingSeats);
    const seatMap = new Map(seatLayout.map((seat) => [seat.seatNumber, seat]));

    const invalidSeats = seats.filter((seat) => !seatMap.has(seat));
    if (invalidSeats.length > 0) {
      return res.status(400).json({ message: 'Invalid seat selection', details: invalidSeats });
    }

    const alreadyBooked = seats.filter((seat) => seatMap.get(seat)?.isBooked);
    if (alreadyBooked.length > 0) {
      return res.status(409).json({ message: 'Some seats are no longer available', seats: alreadyBooked });
    }

  const totalPrice = calculateTotalPrice(seats, seatMap, show.price ?? 0);

  show.seatsBooked = [...remainingSeats, ...seats];
    await show.save();

    booking.seats = seats;
    booking.totalPrice = totalPrice;
    await booking.save();

    return res.json({
      id: booking._id,
      seats: booking.seats,
      totalPrice: booking.totalPrice,
      bookedAt: booking.bookedAt,
      show: normaliseShowPayload(show),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update booking', details: error.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const show = await Show.findById(booking.show);
    if (show) {
  show.seatsBooked = toSeatArray(show.seatsBooked).filter((seat) => !booking.seats.includes(seat));
      await show.save();
    }

    await booking.deleteOne();

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ message: 'Unable to cancel booking', details: error.message });
  }
});

module.exports = router;
