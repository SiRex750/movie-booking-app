const express = require('express');

const Show = require('../models/Show');
const User = require('../models/User');
const auth = require('../middleware/auth');
const jwt = require('jsonwebtoken');

const router = express.Router();

const sortShowsByDate = (shows) => {
  return shows.sort((a, b) => {
    const aDate = new Date(`${a.showDate}T${a.showTime}`);
    const bDate = new Date(`${b.showDate}T${b.showTime}`);
    return aDate - bDate;
  });
};

router.get('/', async (_req, res) => {
  try {
    const shows = await Show.find({ movieId: { $exists: true, $ne: '' } }).sort({ movieTitle: 1 });

    const moviesMap = new Map();

    shows.forEach((show) => {
      if (!show.movieId) {
        return;
      }

      const premiumDelta = show.premiumPrice ?? 0;

      if (!moviesMap.has(show.movieId)) {
        moviesMap.set(show.movieId, {
          id: show.movieId,
          title: show.movieTitle,
          language: show.language,
          posterUrl: show.posterUrl,
          rating: show.rating,
          runtimeMinutes: show.runtimeMinutes,
          genre: show.genre,
          synopsis: show.synopsis,
          cast: show.cast ?? [],
          upcomingShows: [],
        });
      }

      const movie = moviesMap.get(show.movieId);
      movie.upcomingShows.push({
        id: show._id,
        theatreName: show.theatreName,
        location: show.location,
        showDate: show.showDate,
        showTime: show.showTime,
        availableSeats: show.totalSeats - show.seatsBooked.length,
        price: show.price ?? 0,
        premiumPrice: (show.price ?? 0) + premiumDelta,
      });
    });

    const movies = Array.from(moviesMap.values()).map((movie) => ({
      ...movie,
      upcomingShows: sortShowsByDate(movie.upcomingShows).slice(0, 3),
    }));

    return res.json(movies);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch movies', details: error.message });
  }
});

// Personalized recommendations for authenticated user
router.get('/recommended', auth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Authentication required' });

    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ message: 'User not found' });

    const shows = await Show.find({ movieId: { $exists: true, $ne: '' } }).sort({ movieTitle: 1 });

    const moviesMap = new Map();

    shows.forEach((show) => {
      if (!show.movieId) return;

      if (!moviesMap.has(show.movieId)) {
        moviesMap.set(show.movieId, {
          id: show.movieId,
          title: show.movieTitle,
          language: show.language,
          posterUrl: show.posterUrl,
          rating: show.rating,
          runtimeMinutes: show.runtimeMinutes,
          genre: show.genre,
          synopsis: show.synopsis,
          cast: show.cast ?? [],
          upcomingShows: [],
        });
      }

      const movie = moviesMap.get(show.movieId);
      movie.upcomingShows.push({
        id: show._id,
        theatreName: show.theatreName,
        location: show.location,
        showDate: show.showDate,
        showTime: show.showTime,
        availableSeats: show.totalSeats - show.seatsBooked.length,
        price: show.price ?? 0,
        premiumPrice: (show.price ?? 0) + (show.premiumPrice ?? 0),
      });
    });

    const movies = Array.from(moviesMap.values()).map((movie) => ({
      ...movie,
      upcomingShows: movie.upcomingShows.sort((a, b) => new Date(`${a.showDate}T${a.showTime}`) - new Date(`${b.showDate}T${b.showTime}`)).slice(0, 3),
    }));

    // Scoring function using user preferences
    const genrePrefs = Array.isArray(user.genrePrefs) ? user.genrePrefs.map((g) => g.toLowerCase()) : [];
    const languagePrefs = Array.isArray(user.languagePrefs) ? user.languagePrefs.map((l) => l.toLowerCase()) : [];

    const hasGenrePrefs = genrePrefs.length > 0;
    const hasLanguagePrefs = languagePrefs.length > 0;
    const hasPrefs = hasGenrePrefs || hasLanguagePrefs;

    // If user specified preferences, filter movies to only those matching them.
    // - If both genre and language are provided, require a movie to match at least one genre AND at least one language.
    // - If only genrePrefs provided, require movie to match at least one genre.
    // - If only languagePrefs provided, require movie to match at least one language.
    let moviesToScore = movies;
    if (hasPrefs) {
      const filtered = movies.filter((m) => {
        const movieGenre = (m.genre || '').toLowerCase();
        const movieLanguage = (m.language || '').toLowerCase();

        const genreMatch = hasGenrePrefs && genrePrefs.some((gp) => gp && movieGenre.includes(gp));
        const languageMatch = hasLanguagePrefs && languagePrefs.some((lp) => lp && (movieLanguage === lp || movieLanguage.includes(lp)));

        if (hasGenrePrefs && hasLanguagePrefs) {
          return genreMatch && languageMatch;
        }
        if (hasGenrePrefs) return genreMatch;
        if (hasLanguagePrefs) return languageMatch;
        return false;
      });

      moviesToScore = filtered;
    }

    // If preferences were provided but no movies matched, return empty array (frontend may fallback if desired)
    if (hasPrefs && moviesToScore.length === 0) {
      return res.json([]);
    }

    const scored = moviesToScore.map((m) => {
      let score = 0;

      const movieGenre = (m.genre || '').toLowerCase();
      const movieLanguage = (m.language || '').toLowerCase();

      // Genre matches
      for (const gp of genrePrefs) {
        if (!gp) continue;
        if (movieGenre.includes(gp)) score += 3;
      }

      // Language matches (strong preference)
      for (const lp of languagePrefs) {
        if (!lp) continue;
        if (movieLanguage === lp || movieLanguage.includes(lp)) score += 3;
      }

      // Boost by rating (normalized)
      if (typeof m.rating === 'number' && m.rating > 0) {
        score += m.rating / 10; // rating 0-10 scaled to 0-1
      }

      // Slightly prefer movies with upcoming shows
      score += (m.upcomingShows?.length ?? 0) * 0.1;

      return { movie: m, score };
    });

    const sorted = scored
      .sort((a, b) => {
        // primary: score, secondary: rating, tertiary: has upcoming shows
        if (b.score !== a.score) return b.score - a.score;
        if ((b.movie.rating || 0) !== (a.movie.rating || 0)) return (b.movie.rating || 0) - (a.movie.rating || 0);
        return (b.movie.upcomingShows?.length || 0) - (a.movie.upcomingShows?.length || 0);
      })
      .map((s) => s.movie);

    // Return only top 4 recommendations
    const recommended = sorted.slice(0, 4);

    return res.json(recommended);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to generate recommendations', details: error.message });
  }
});

router.get('/:movieId', async (req, res) => {
  try {
    const shows = await Show.find({ movieId: req.params.movieId }).sort({ showDate: 1, showTime: 1 });

    if (shows.length === 0) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const [firstShow] = shows;

    // Group showtimes by theatre
    const groupedByTheatre = shows.reduce((acc, show) => {
      const entry = acc.find((group) => group.theatreName === show.theatreName);
      const showtime = {
        id: show._id,
        theatreName: show.theatreName,
        location: show.location,
        showDate: show.showDate,
        showTime: show.showTime,
        availableSeats: show.totalSeats - show.seatsBooked.length,
        price: show.price ?? 0,
        premiumPrice: (show.price ?? 0) + (show.premiumPrice ?? 0),
      };

      if (entry) {
        entry.showtimes.push(showtime);
      } else {
        acc.push({ theatreName: show.theatreName, location: show.location, showtimes: [showtime] });
      }

      return acc;
    }, []);

    groupedByTheatre.forEach((group) => {
      group.showtimes = sortShowsByDate(group.showtimes);
    });

    // Optionally read requesting user from token (do not require auth)
    let requestingUser = null;
    try {
      const authHeader = req.headers.authorization || '';
      if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'changeme');
        requestingUser = await User.findById(decoded.id).lean();
      }
    } catch (e) {
      requestingUser = null; // ignore invalid token
    }

    // Compute watch-next: aggregate other movies and score by similarity to current movie
    const otherShows = await Show.find({ movieId: { $ne: req.params.movieId }, movieId: { $exists: true, $ne: '' } });
    const otherMap = new Map();
    otherShows.forEach((s) => {
      if (!otherMap.has(s.movieId)) {
        otherMap.set(s.movieId, {
          id: s.movieId,
          title: s.movieTitle,
          language: s.language,
          posterUrl: s.posterUrl,
          rating: s.rating,
          runtimeMinutes: s.runtimeMinutes,
          genre: s.genre,
          synopsis: s.synopsis,
          cast: s.cast ?? [],
        });
      }
    });

    const targetGenre = (firstShow.genre || '').toLowerCase();
    const targetLanguage = (firstShow.language || '').toLowerCase();
    const targetCast = Array.isArray(firstShow.cast) ? firstShow.cast.map((c) => c.toLowerCase()) : [];

    const similarities = [];
    for (const m of Array.from(otherMap.values())) {
      let score = 0;
      const mg = (m.genre || '').toLowerCase();
      const ml = (m.language || '').toLowerCase();
      const mc = Array.isArray(m.cast) ? m.cast.map((c) => c.toLowerCase()) : [];

      // genre overlap (token-based)
      if (targetGenre && mg) {
        const targetTokens = targetGenre.split(/\s*[•,\/\-]\s*|\s+/).filter(Boolean);
        const movieTokens = mg.split(/\s*[•,\/\-]\s*|\s+/).filter(Boolean);
        const common = targetTokens.filter((t) => movieTokens.includes(t));
        score += common.length * 3;
      }

      // language match
      if (targetLanguage && ml && (ml === targetLanguage || ml.includes(targetLanguage))) score += 3;

      // cast overlap (each shared cast adds 2)
      const sharedCast = targetCast.filter((c) => mc.includes(c));
      score += sharedCast.length * 2;

      // rating proximity (smaller difference -> higher score)
      if (typeof m.rating === 'number' && typeof firstShow.rating === 'number') {
        const diff = Math.abs((m.rating || 0) - (firstShow.rating || 0));
        score += Math.max(0, 2 - diff / 5); // small boost if ratings are close
      }

      similarities.push({ movie: m, score });
    }

    similarities.sort((a, b) => b.score - a.score);
    const watchNext = similarities.length > 0 && similarities[0].score > 0 ? similarities[0].movie : null;

    // Filter and sort theatres by user's city/area when possible (best-effort using theatreName matching)
    if (requestingUser && (requestingUser.city || requestingUser.area)) {
      const city = (requestingUser.city || '').toLowerCase();
      const area = (requestingUser.area || '').toLowerCase();

      groupedByTheatre.sort((a, b) => {
        const aName = a.theatreName.toLowerCase();
        const bName = b.theatreName.toLowerCase();

        const aKey = area && aName.includes(area) ? 0 : city && aName.includes(city) ? 1 : 2;
        const bKey = area && bName.includes(area) ? 0 : city && bName.includes(city) ? 1 : 2;

        if (aKey !== bKey) return aKey - bKey;
        return a.theatreName.localeCompare(b.theatreName);
      });
    }

    const payload = {
      id: firstShow.movieId,
      title: firstShow.movieTitle,
      language: firstShow.language,
      posterUrl: firstShow.posterUrl,
      rating: firstShow.rating,
      runtimeMinutes: firstShow.runtimeMinutes,
      genre: firstShow.genre,
      synopsis: firstShow.synopsis,
      cast: firstShow.cast ?? [],
      shows: sortShowsByDate(
        shows.map((show) => ({
          id: show._id,
          theatreName: show.theatreName,
          showDate: show.showDate,
          showTime: show.showTime,
          availableSeats: show.totalSeats - show.seatsBooked.length,
          price: show.price ?? 0,
          premiumPrice: (show.price ?? 0) + (show.premiumPrice ?? 0),
        }))
      ),
      theatres: groupedByTheatre,
      watchNext,
    };

    return res.json(payload);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch movie details', details: error.message });
  }
});

module.exports = router;
