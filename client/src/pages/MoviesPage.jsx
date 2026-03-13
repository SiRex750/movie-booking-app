// Movies page - browse all available movies with search and recommendations
import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import SearchBar from '../components/SearchBar';
import RecommendedMovies from '../components/RecommendedMovies';
import PreferencePrompt from '../components/PreferencePrompt';
import { useAuth } from '../context/AuthContext';

const MoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [recommended, setRecommended] = useState([]);
  const { user, bookings } = useAuth();
  const navigate = useNavigate();
  
  // Get "Your Next Watch" recommendation based on most recent booking
  const nextWatchMovie = useMemo(() => {
    if (!user || !bookings || bookings.length === 0) return null;
    
    // Get most recent booking
    const recentBooking = [...bookings].sort((a, b) => 
      new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime()
    )[0];
    
    if (!recentBooking || !recentBooking.show) return null;
    
    const bookedMovieId = recentBooking.show.movieId;
    const bookedMovie = movies.find(m => m.id === bookedMovieId);
    
    if (!bookedMovie) return null;
    
    // Get all booked movie IDs to exclude them
    const bookedMovieIds = new Set(bookings.map(b => b.show?.movieId).filter(Boolean));
    
    // Extract genre and language from booked movie
    const bookedGenre = bookedMovie.genre.split('•')[0].trim();
    const bookedLanguage = bookedMovie.language;
    
    // Find similar movies that haven't been booked yet
    const similarMovies = movies.filter(movie => {
      if (bookedMovieIds.has(movie.id)) return false; // Exclude already booked movies
      
      const movieGenre = movie.genre.split('•')[0].trim();
      const genreMatch = movieGenre === bookedGenre || movie.genre.includes(bookedGenre);
      const languageMatch = movie.language === bookedLanguage;
      
      // Prefer movies that match both genre AND language
      return genreMatch && languageMatch;
    });
    
    // If no exact matches, try genre OR language match
    const fallbackMovies = similarMovies.length === 0 
      ? movies.filter(movie => {
          if (bookedMovieIds.has(movie.id)) return false;
          const movieGenre = movie.genre.split('•')[0].trim();
          return movieGenre === bookedGenre || movie.genre.includes(bookedGenre) || movie.language === bookedLanguage;
        })
      : similarMovies;
    
    // Prefer movies with higher ratings
    const sortedSimilar = fallbackMovies.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    
    return sortedSimilar[0] || null;
  }, [user, bookings, movies]);
  
  // Filter movies based on search query
  const filteredMovies = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return movies.filter((movie) => 
      movie.title.toLowerCase().includes(query) ||
      movie.genre.toLowerCase().includes(query) ||
      movie.language.toLowerCase().includes(query) ||
      movie.cast.some(actor => actor.toLowerCase().includes(query))
    );
  }, [movies, searchQuery]);

  // Get upcoming movies (movies with rating 0)
  const upcomingMovies = useMemo(() => {
    return movies.filter((movie) => movie.rating === 0);
  }, [movies]);

  // Fetch personalized recommendations for logged in user; fall back to top-rated
  useEffect(() => {
    let mounted = true;

    const fetchRecommended = async () => {
      try {
        const { data } = await api.get('/movies/recommended');
        if (!mounted) return;
        if (Array.isArray(data) && data.length > 0) {
          setRecommended(data);
          return;
        }
      } catch (err) {
        // Ignore error and fall back to top-rated
      }

      // Fallback: top-rated movies from loaded movies
      if (mounted) {
        setRecommended(
          [...movies].filter((m) => m.rating > 0).sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4)
        );
      }
    };

    fetchRecommended();

    return () => {
      mounted = false;
    };
  }, [movies]);

  // Load all movies on mount
  useEffect(() => {
    const loadMovies = async () => {
      try {
        const { data } = await api.get('/movies');
        setMovies(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load movies right now.');
      } finally {
        setIsLoading(false);
      }
    };

    loadMovies();
  }, []);

  if (isLoading) {
    return <p className="page-message">Loading showtimes…</p>;
  }

  if (error) {
    return <p className="page-message">{error}</p>;
  }

  const displayName = user ? (user.name || (user.email ? user.email.split('@')[0] : 'there')) : null;

  return (
    <div className="movies-page">
      {/* Hero section with two columns */}
      <section className="hero-split">
        <div className="hero-split__left">
          <div className="hero-card">
            <p className="hero__eyebrow">BOOKING NOW</p>
            <div className="hero-heading">
              <h1>{displayName ? `Hi ${displayName}, grab your seats.` : 'Grab your seats'}</h1>
              <p className="hero__subtitle">
                Discover new releases, explore showtimes across theatres, reserve multiple seats in seconds and have an unforgettable experience through our Multiplex Movie booking platform.
              </p>
            </div>
          </div>
          <div className="search-section">
            <h2 className="search-section__title">Search Movies</h2>
            <SearchBar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
            <p className="search-section__hint">Scroll down to explore.</p>
          </div>
        </div>
        
        {nextWatchMovie && (
          <div className="hero-split__right">
            <RecommendedMovies movies={[nextWatchMovie]} title="Your Next Watch" />
          </div>
        )}
      </section>

      {/* Show preference prompt if user has no preferences set - hide when searching */}
      {!searchQuery && (
        <>
          {user && (!user.genrePrefs || user.genrePrefs.length === 0) && (!user.languagePrefs || user.languagePrefs.length === 0) ? (
            <PreferencePrompt />
          ) : (
            <RecommendedMovies movies={recommended} title="Recommended for You" />
          )}

          {/* Upcoming movies section */}
          {upcomingMovies.length > 0 && (
            <RecommendedMovies movies={upcomingMovies} title="Coming Soon" />
          )}
        </>
      )}

      {/* Movie grid */}
      <section className="movies-section">
        <h2 className="section-title">All Movies</h2>
        <div className={"movie-grid " + (searchQuery && filteredMovies.length === 1 ? 'movie-grid--single' : '')} aria-label="Available movies">
        {filteredMovies
          .filter((movie) => Boolean(movie.id))
          .map((movie) => (
          <article key={movie.id} className="movie-card">
            <button type="button" className="movie-card__link" onClick={() => navigate(`/movies/${movie.id}`)}>
              {/* Movie poster with fallback */}
              {movie.posterUrl ? (
                <img
                  src={movie.posterUrl}
                  alt={`Poster for ${movie.title}`}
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
              
              {/* Movie details */}
              <div className="movie-card__content">
                <div className="movie-card__meta">
                  <span>⭐ {movie.rating.toFixed(1)}</span>
                  <span>•</span>
                  <span>{movie.runtimeMinutes} min</span>
                  <span>•</span>
                  <span>{movie.genre}</span>
                  <span>•</span>
                  <span>{movie.language}</span>
                </div>
                <h2 className="movie-card__title">{movie.title}</h2>
                <p className="movie-card__synopsis">{movie.synopsis}</p>
                {movie.cast.length > 0 && (
                  <p className="movie-card__cast" aria-label={`Top cast for ${movie.title}`}>
                    <span className="movie-card__cast-label">Starring</span>
                    {movie.cast.slice(0, 3).join(', ')}
                  </p>
                )}
                <span className="movie-card__cta">View showtimes</span>
              </div>
            </button>
          </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default MoviesPage;
