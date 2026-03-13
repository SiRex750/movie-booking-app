// Component for prompting users to set their genre and language preferences
import { useCallback, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

// Available options for preferences
const AVAILABLE_GENRES = [
  'Action',
  'Drama',
  'Comedy',
  'Sci-Fi',
  'Adventure',
  'Animation',
  'Thriller',
  'Period Drama',
  'Epic',
  'Family',
];

const AVAILABLE_LANGUAGES = ['English', 'Telugu', 'Kannada', 'Hindi', 'Tamil', 'Malayalam'];

const PreferencePrompt = () => {
  const { user, refreshProfile } = useAuth();
  
  // Initialize with user's existing preferences or empty arrays
  const [genres, setGenres] = useState(user?.genrePrefs ?? []);
  const [languages, setLanguages] = useState(user?.languagePrefs ?? []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Toggle genre selection
  const toggleGenre = (g) => {
    setGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  // Toggle language selection
  const toggleLanguage = (l) => {
    setLanguages((prev) => (prev.includes(l) ? prev.filter((x) => x !== l) : [...prev, l]));
  };

  // Save preferences to backend
  const handleSubmit = useCallback(async () => {
    setError(null);

    // Require at least one preference
    if (genres.length === 0 && languages.length === 0) {
      setError('Please select at least one genre or language preference.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.patch('/auth/me', { 
        genrePrefs: genres.length ? genres : undefined, 
        languagePrefs: languages.length ? languages : undefined 
      });
      await refreshProfile();
    } catch (err) {
      setError(err?.response?.data?.message ?? err?.message ?? 'Unable to save preferences');
    } finally {
      setIsSubmitting(false);
    }
  }, [genres, languages, refreshProfile]);

  return (
    <section className="preference-prompt">
      <h3>Tell us what you like</h3>
      <p>Choose some favorite genres or preferred languages and we'll tailor recommendations for you.</p>

      <div className="preference-grid">
        {/* Genre selection */}
        <div>
          <strong>Genres</strong>
          <div className="chips">
            {AVAILABLE_GENRES.map((g) => (
              <button
                key={g}
                type="button"
                className={`chip ${genres.includes(g) ? 'chip--active' : ''}`}
                onClick={() => toggleGenre(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Language selection */}
        <div>
          <strong>Languages</strong>
          <div className="chips">
            {AVAILABLE_LANGUAGES.map((l) => (
              <button
                key={l}
                type="button"
                className={`chip ${languages.includes(l) ? 'chip--active' : ''}`}
                onClick={() => toggleLanguage(l)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <p className="form-error">{error}</p>}

      {/* Save button */}
      <div className="preference-actions">
        <button type="button" onClick={handleSubmit} disabled={isSubmitting} className="btn btn-primary">
          {isSubmitting ? 'Saving…' : 'Save preferences'}
        </button>
      </div>
    </section>
  );
};

export default PreferencePrompt;
