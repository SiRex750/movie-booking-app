// Authentication dialog with login and signup forms
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const initialFormState = { 
  name: '', 
  email: '', 
  password: '', 
  age: '', 
  sex: '', 
  genrePrefs: [], 
  languagePrefs: [] 
};

const GENRE_OPTIONS = ['Action', 'Sci-Fi', 'Drama', 'Comedy', 'Thriller', 'Horror', 'Romance', 'Animation', 'Documentary'];
const LANGUAGE_OPTIONS = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Bengali', 'Marathi'];

const AuthDialog = ({ open, mode, onClose, onSuccess }) => {
  const { login, signup } = useAuth();
  
  // Form state and UI state
  const [formState, setFormState] = useState(initialFormState);
  const [activeMode, setActiveMode] = useState(mode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [showGenreDropdown, setShowGenreDropdown] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);

  // Reset form when dialog opens or mode changes
  useEffect(() => {
    if (open) {
      setActiveMode(mode);
      setFormState(initialFormState);
      setError(null);
    }
  }, [mode, open]);

  // Clean up when dialog closes
  useEffect(() => {
    if (!open) {
      setFormState(initialFormState);
      setError(null);
      setIsSubmitting(false);
    }
  }, [open]);

  // Dynamic title based on mode
  const title = useMemo(() => (activeMode === 'login' ? 'Welcome back' : 'Create an account'), [activeMode]);

  // Toggle between login and signup modes
  const toggleMode = () => {
    setActiveMode((prev) => (prev === 'login' ? 'signup' : 'login'));
    setError(null);
  };

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  // Handle checkbox changes for preferences
  const handleCheckboxChange = (field, value) => {
    setFormState((prev) => {
      const currentList = prev[field];
      const updated = currentList.includes(value)
        ? currentList.filter((item) => item !== value)
        : [...currentList, value];
      return { ...prev, [field]: updated };
    });
  };

  // Handle form submission
  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (activeMode === 'login') {
        await login(formState.email, formState.password);
      } else {
        const ageNumber = formState.age ? Number(formState.age) : undefined;
        
        await signup(formState.name, formState.email, formState.password, {
          age: ageNumber,
          sex: formState.sex || undefined,
          genrePrefs: formState.genrePrefs,
          languagePrefs: formState.languagePrefs,
        });
      }
      onSuccess();
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Don't render if not open
  if (!open) {
    return null;
  }

  return (
    <div className="auth-dialog" role="dialog" aria-modal="true">
      {/* Backdrop for modal */}
      <div className="auth-dialog__backdrop" onClick={onClose} aria-hidden="true" />
      
      <div className="auth-dialog__panel">
        {/* Close button */}
        <button type="button" className="auth-dialog__close" onClick={onClose} aria-label="Close">
          ×
        </button>
        
        <h2>{title}</h2>
        <p className="auth-dialog__subtitle">
          {activeMode === 'login' 
            ? 'Sign in to manage your bookings and checkout faster.' 
            : 'Join Movie Booker to start reserving your seats.'}
        </p>
        
        <form className="form" onSubmit={handleSubmit}>
          {/* Additional fields for signup */}
          {activeMode === 'signup' && (
            <>
              <label className="form-field">
                <span>Name</span>
                <input
                  type="text"
                  name="name"
                  value={formState.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                />
              </label>
              
              <label className="form-field">
                <span>Age</span>
                <select name="age" value={formState.age} onChange={handleChange}>
                  <option value="">Select age</option>
                  {Array.from({ length: 82 }, (_, i) => i + 18).map((age) => (
                    <option key={age} value={age}>
                      {age}
                    </option>
                  ))}
                </select>
              </label>
              
              <label className="form-field">
                <span>Sex</span>
                <select name="sex" value={formState.sex} onChange={handleChange}>
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </label>
              
              <div className="form-field">
                <span>Favourite Genres</span>
                <div className="dropdown-wrapper">
                  <button
                    type="button"
                    className="dropdown-toggle"
                    onClick={() => setShowGenreDropdown(!showGenreDropdown)}
                  >
                    {formState.genrePrefs.length > 0 
                      ? `${formState.genrePrefs.length} selected` 
                      : 'Select genres'}
                    <span className="dropdown-arrow">▼</span>
                  </button>
                  {showGenreDropdown && (
                    <div className="dropdown-menu">
                      {GENRE_OPTIONS.map((genre) => (
                        <label key={genre} className="dropdown-item">
                          <input
                            type="checkbox"
                            checked={formState.genrePrefs.includes(genre)}
                            onChange={() => handleCheckboxChange('genrePrefs', genre)}
                          />
                          <span>{genre}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="form-field">
                <span>Preferred Languages</span>
                <div className="dropdown-wrapper">
                  <button
                    type="button"
                    className="dropdown-toggle"
                    onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                  >
                    {formState.languagePrefs.length > 0 
                      ? `${formState.languagePrefs.length} selected` 
                      : 'Select languages'}
                    <span className="dropdown-arrow">▼</span>
                  </button>
                  {showLanguageDropdown && (
                    <div className="dropdown-menu">
                      {LANGUAGE_OPTIONS.map((language) => (
                        <label key={language} className="dropdown-item">
                          <input
                            type="checkbox"
                            checked={formState.languagePrefs.includes(language)}
                            onChange={() => handleCheckboxChange('languagePrefs', language)}
                          />
                          <span>{language}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
          
          {/* Common fields for both login and signup */}
          <label className="form-field">
            <span>Email</span>
            <input type="email" name="email" value={formState.email} onChange={handleChange} required />
          </label>
          
          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={formState.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </label>
          
          {/* Error message */}
          {error && <p className="form-error">{error}</p>}
          
          {/* Submit button */}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Processing…' : activeMode === 'login' ? 'Log in' : 'Sign up'}
          </button>
        </form>
        
        {/* Toggle between login and signup */}
        <button type="button" className="link" onClick={toggleMode}>
          {activeMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
        </button>
      </div>
    </div>
  );
};

export default AuthDialog;
