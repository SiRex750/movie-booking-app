const express = require('express');

const Show = require('../models/Show');
const buildSeatLayout = require('../utils/seatLayout');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { theatre, movie, date } = req.query;
    const query = {};

    if (theatre) {
      query.theatreName = theatre;
    }
    if (movie) {
      query.movieTitle = movie;
    }
    if (date) {
      query.showDate = date;
    }

    const shows = await Show.find(query).sort({ showDate: 1, showTime: 1 });

    return res.json(
      shows.map((show) => ({
        id: show._id,
        movieTitle: show.movieTitle,
        movieId: show.movieId,
        posterUrl: show.posterUrl,
        rating: show.rating,
        runtimeMinutes: show.runtimeMinutes,
        genre: show.genre,
        location: show.location,
        theatreName: show.theatreName,
        showDate: show.showDate,
        showTime: show.showTime,
        price: show.price,
        premiumPrice: (show.price ?? 0) + (show.premiumPrice ?? 0),
        totalSeats: show.totalSeats,
        availableSeats: show.totalSeats - show.seatsBooked.length,
      }))
    );
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch shows', details: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const show = await Show.findById(req.params.id);

    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }

    const layoutConfig = Array.isArray(show.layoutConfig) ? show.layoutConfig : [];
    const seatsPerRow = layoutConfig.length > 0 ? Math.max(...layoutConfig) : show.seatsPerRow;
    const seatLayout = buildSeatLayout({
      rows: show.rows,
      seatsPerRow: show.seatsPerRow,
      seatsBooked: show.seatsBooked,
      premiumRows: show.premiumRows ?? 0,
      seatLayoutTemplate: show.seatLayoutTemplate,
      basePrice: show.price ?? 0,
      premiumPrice: show.premiumPrice ?? 0,
    });

    return res.json({
      id: show._id,
      movieTitle: show.movieTitle,
      movieId: show.movieId,
      posterUrl: show.posterUrl,
      rating: show.rating,
      runtimeMinutes: show.runtimeMinutes,
      genre: show.genre,
      synopsis: show.synopsis,
      location: show.location,
      theatreName: show.theatreName,
      showDate: show.showDate,
      showTime: show.showTime,
      price: show.price,
      premiumPrice: (show.price ?? 0) + (show.premiumPrice ?? 0),
      pricing: {
        standard: show.price ?? 0,
        premium: (show.price ?? 0) + (show.premiumPrice ?? 0),
      },
      cast: show.cast ?? [],
      totalSeats: show.totalSeats,
      availableSeats: show.totalSeats - show.seatsBooked.length,
      rows: show.effectiveRows,
      seatsPerRow,
      premiumRows: Math.min(show.premiumRows ?? 0, layoutConfig.length),
      layoutConfig,
      seatLayout,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch show', details: error.message });
  }
});

module.exports = router;
