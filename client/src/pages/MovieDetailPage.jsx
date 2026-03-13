// Movie detail page - view movie information and select showtimes
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
// Approximate coordinates for common Bengaluru areas used in seeds.
// If you add more theatres/areas later, extend this map with lat/lng.
const AREA_COORDS = {
  Koramangala: { lat: 12.9352, lon: 77.6245 },
  Indiranagar: { lat: 12.9719, lon: 77.6412 },
  'MG Road': { lat: 12.9754, lon: 77.6050 },
  Whitefield: { lat: 12.9799, lon: 77.7497 },
  Jayanagar: { lat: 12.9250, lon: 77.5938 },
  Malleshwaram: { lat: 13.0145, lon: 77.5704 },
  Rajajinagar: { lat: 13.0056, lon: 77.5456 },
  Basaveshwarnagar: { lat: 12.9803, lon: 77.5486 },
  Banashankari: { lat: 12.9280, lon: 77.5649 },
  Bengaluru: { lat: 12.9716, lon: 77.5946 },
};

// Normalized lookup (lowercase keys) to allow case-insensitive matching
const AREA_COORDS_NORM = Object.fromEntries(
  Object.entries(AREA_COORDS).map(([k, v]) => [k.toLowerCase().trim(), v])
);

function getCoordsForName(name) {
  if (!name) return null;
  const key = String(name).toLowerCase().trim();
  return AREA_COORDS_NORM[key] || null;
}

function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon), Math.sqrt(1 - (sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon)));
  return R * c;
}

const MovieDetailPage = () => {
  const { movieId = '' } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const [userCoords, setUserCoords] = useState(null);

  // Fetch movie details on mount or when movieId changes
  useEffect(() => {
    const fetchMovie = async () => {
      if (!movieId) {
        return;
      }
      
      setIsLoading(true);
      setError(null);
      
      try {
        const { data } = await api.get(`/movies/${movieId}`);
        setMovie(data);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          setError('Movie not found. Please choose a different showtime.');
        } else {
          setError(err instanceof Error ? err.message : 'Unable to load this movie right now.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchMovie();
  }, [movieId]);

  // Use profile location (area or city) to compute approximate coordinates
  useEffect(() => {
    const areaKey = user?.area || user?.city || null;
    if (!areaKey) {
      setUserCoords(null);
      return;
    }

    const coords = getCoordsForName(areaKey);
    if (coords) {
      setUserCoords({ lat: coords.lat, lon: coords.lon });
    } else {
      // If the exact area isn't in AREA_COORDS, fall back to Bengaluru center
      const centre = AREA_COORDS.Bengaluru;
      setUserCoords({ lat: centre.lat, lon: centre.lon });
    }
  }, [user]);

  if (isLoading) {
    return <p className="page-message">Loading movie details…</p>;
  }

  if (error || !movie) {
    return (
      <div className="card">
        <p className="page-message">{error ?? 'Movie not found.'}</p>
        <button type="button" className="secondary" onClick={() => navigate('/')}>
          Back to movies
        </button>
      </div>
    );
  }

  const { posterUrl, title, rating, runtimeMinutes, genre, synopsis, theatres, language } = movie;

  // Precompute distances and sorting outside of JSX (JSX expects expressions only)
  const theatresWithDistance = (theatres || []).map((t) => {
    const areaKey = t.location || t.theatreName || 'Bengaluru';
    const areaCoords = getCoordsForName(areaKey) || AREA_COORDS.Bengaluru;
    let distanceKm = null;
    if (userCoords && areaCoords) {
      try {
        distanceKm = haversineKm(userCoords, { lat: areaCoords.lat, lon: areaCoords.lon });
      } catch (e) {
        distanceKm = null;
      }
    }
    return { ...t, distanceKm };
  });

  const displayedTheatres = userCoords
    ? theatresWithDistance.slice().sort((a, b) => {
        if (a.distanceKm == null && b.distanceKm == null) return a.theatreName.localeCompare(b.theatreName);
        if (a.distanceKm == null) return 1;
        if (b.distanceKm == null) return -1;
        return a.distanceKm - b.distanceKm;
      })
    : theatresWithDistance;

  return (
    <div className="movie-detail">
      {/* Movie hero section */}
      <section className="movie-detail__hero">
        {/* Poster */}
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={`Poster for ${title}`}
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = '/placeholder-poster.svg';
            }}
          />
        ) : (
          <img src="/placeholder-poster.svg" alt="Poster placeholder" loading="lazy" />
        )}
        
        {/* Movie info */}
        <div className="movie-detail__info">
          <p className="hero__eyebrow">Now Showing</p>
          <h1>{title}</h1>
          <p className="movie-detail__meta">
            <span>⭐ {rating.toFixed(1)}</span>
            <span>•</span>
            <span>{runtimeMinutes} min</span>
            <span>•</span>
            <span>{genre}</span>
            <span>•</span>
            <span>{language}</span>
          </p>
          <p className="movie-detail__synopsis">{synopsis}</p>
          {movie.cast.length > 0 && (
            <p className="movie-detail__cast">Starring {movie.cast.join(', ')}</p>
          )}
          <p className="movie-detail__hint">Choose a theatre and time to continue to seat selection.</p>
        </div>
      </section>

      {/* Showtimes by theatre */}
      <section className="movie-detail__shows" aria-label="Available showtimes">
        {displayedTheatres.map((theatre) => (
          <article key={theatre.theatreName} className="theatre-card">
            <header>
              <h2>
                {theatre.theatreName}
                {theatre.location ? <small className="theatre-location"> · {theatre.location}</small> : null}
              </h2>
              <p className="theatre-card__subtitle">Select a showtime</p>
            </header>
            <div className="theatre-card__showtimes">
              {theatre.showtimes.map((show) => (
                <button
                  key={show.id}
                  type="button"
                  className="showtime-chip"
                  onClick={() => navigate(`/movies/${movieId}/show/${show.id}`)}
                >
                  <span>{show.showDate}</span>
                  <strong>{show.showTime}</strong>
                  <span>{show.availableSeats} seats left</span>
                  <span>
                    From ₹{Math.round(show.price)}
                    {show.premiumPrice > show.price ? ` · Premium ₹${Math.round(show.premiumPrice)}` : ''}
                  </span>
                </button>
              ))}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default MovieDetailPage;
