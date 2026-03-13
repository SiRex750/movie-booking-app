// Shows a grid of recommended movies
// Simple component that displays movie cards in a nice layout

import { useNavigate } from 'react-router-dom';

const RecommendedMovies = ({ movies, title }) => {
  const navigate = useNavigate();

  // If no movies, don't show anything
  if (!movies.length) return null;

  return (
    <section className="recommended-movies">
      <h2 className="recommended-movies__title">{title}</h2>
      
      <div className="recommended-movies__grid">
        {/* Loop through each movie and show a card */}
        {movies.map((movie) => (
          <article key={movie.id} className="recommended-movie-card">
            <button
              type="button"
              className="recommended-movie-card__link"
              onClick={() => navigate(`/movies/${movie.id}`)}
            >
              {/* Show movie poster image */}
              <img
                src={movie.posterUrl || '/placeholder-poster.svg'}
                alt={`Poster for ${movie.title}`}
                loading="lazy"
              />
              
              {/* Show movie title and rating */}
              <div className="recommended-movie-card__content">
                <h3 className="recommended-movie-card__title">{movie.title}</h3>
                <div className="recommended-movie-card__meta">
                  <span>⭐ {movie.rating.toFixed(1)}</span>
                  <span>{movie.genre} • {movie.language}</span>
                </div>
              </div>
            </button>
          </article>
        ))}
      </div>
    </section>
  );
};

export default RecommendedMovies;

