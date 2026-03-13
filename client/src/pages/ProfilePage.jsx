// Profile page - manage user profile and view bookings
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { format } from '../utils/dateFormat';

// Available options for preferences
const GENRE_OPTIONS = ['Action', 'Sci-Fi', 'Drama', 'Comedy', 'Thriller', 'Horror', 'Romance', 'Animation', 'Documentary'];
const LANGUAGE_OPTIONS = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Malayalam', 'Bengali', 'Marathi'];

const ProfilePage = () => {
  const { user, bookings, refreshProfile } = useAuth();
  const navigate = useNavigate();
  
  // Form state - initialize from user data
  const [formState, setFormState] = useState({
    name: user?.name ?? '',
    age: user?.age ? String(user.age) : '',
    sex: user?.sex ?? '',
    city: user?.city ?? '',
    area: user?.area ?? '',
    genrePrefs: user?.genrePrefs ?? [],
    languagePrefs: user?.languagePrefs ?? [],
  });
  
  // UI state
  const [isSaving, setIsSaving] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [confirm, setConfirm] = useState(null);

  // Update form when user data changes
  useEffect(() => {
    setFormState({
      name: user?.name ?? '',
      age: user?.age ? String(user.age) : '',
      sex: user?.sex ?? '',
      city: user?.city ?? '',
      area: user?.area ?? '',
      genrePrefs: user?.genrePrefs ?? [],
      languagePrefs: user?.languagePrefs ?? [],
    });
  }, [user]);

  // Handle text input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for age - only allow digits, max 120
    if (name === 'age') {
      const digits = value.replace(/[^0-9]/g, '').slice(0, 3);
      const num = digits === '' ? '' : String(Math.min(120, Number(digits)));
      setFormState((prev) => ({ ...prev, age: num }));
      return;
    }
    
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

  // Get user's location using geolocation API
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by your browser');
      return;
    }
    
    setIsFetchingLocation(true);
    setError(null);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          // Use reverse geocoding API (OpenStreetMap Nominatim)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          const city = data.address?.city || data.address?.town || data.address?.village || 'Unknown';
          const area = data.address?.suburb || data.address?.neighbourhood || data.address?.district || '';
          setFormState((prev) => ({ ...prev, city, area }));
        } catch (err) {
          setError('Unable to fetch location name');
        } finally {
          setIsFetchingLocation(false);
        }
      },
      () => {
        setError('Permission denied or location unavailable');
        setIsFetchingLocation(false);
      }
    );
  };

  // Save profile changes
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSaving(true);
    setError(null);
    setMessage(null);
    
    try {
      const ageNumber = formState.age ? Number(formState.age) : undefined;
      await api.patch('/auth/me', {
        name: formState.name,
        age: ageNumber,
        sex: formState.sex || undefined,
        city: formState.city || undefined,
        area: formState.area || undefined,
        genrePrefs: formState.genrePrefs,
        languagePrefs: formState.languagePrefs,
      });
      await refreshProfile();
      setMessage('Profile updated');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  // Cancel a booking
  const handleCancelBooking = async (bookingId) => {
    setCancellingId(bookingId);
    try {
      await api.delete(`/bookings/${bookingId}`);
      await refreshProfile();
      setMessage('Booking cancelled successfully');
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel booking');
      setTimeout(() => setError(null), 3000);
    } finally {
      setCancellingId(null);
    }
  };

  // Change seats - cancel existing booking and navigate to seat selection
  const handleChangeSeats = async (show, bookingId) => {
    if (!show) return;
    
    try {
      setCancellingId(bookingId);
      await api.delete(`/bookings/${bookingId}`);
      await refreshProfile();
    } finally {
      setCancellingId(null);
      navigate(`/movies/${show.movieId}/show/${show.id}`);
    }
  };

  // Show login prompt if not authenticated
  if (!user) {
    return <p className="page-message">Sign in to view your profile.</p>;
  }

  return (
    <div className="profile-page">
      {/* Profile edit form */}
      <section className="profile-card card">
        <h1>My Profile</h1>
        <form className="form profile-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Name</span>
            <input name="name" value={formState.name} onChange={handleChange} minLength={2} required />
          </label>
          
          <div className="form-row">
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
          </div>
          
          <div className="form-row">
            <label className="form-field">
              <span>City</span>
              <input name="city" value={formState.city} onChange={handleChange} placeholder="Enter city" />
            </label>
            <label className="form-field">
              <span>Area / District</span>
              <input name="area" value={formState.area} onChange={handleChange} placeholder="Enter area" />
            </label>
          </div>
          
          <div className="location-button-wrapper">
            <button
              type="button"
              className="secondary location-btn"
              onClick={handleGetLocation}
              disabled={isFetchingLocation}
            >
              {isFetchingLocation ? '📍 Getting location...' : '📍 Use My Location'}
            </button>
          </div>
          
          {/* Genre preferences */}
          <fieldset className="form-fieldset">
            <legend>Favourite Genres</legend>
            <div className="checkbox-grid">
              {GENRE_OPTIONS.map((genre) => (
                <label key={genre} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formState.genrePrefs.includes(genre)}
                    onChange={() => handleCheckboxChange('genrePrefs', genre)}
                  />
                  <span>{genre}</span>
                </label>
              ))}
            </div>
          </fieldset>
          
          {/* Language preferences */}
          <fieldset className="form-fieldset">
            <legend>Preferred Languages</legend>
            <div className="checkbox-grid">
              {LANGUAGE_OPTIONS.map((language) => (
                <label key={language} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formState.languagePrefs.includes(language)}
                    onChange={() => handleCheckboxChange('languagePrefs', language)}
                  />
                  <span>{language}</span>
                </label>
              ))}
            </div>
          </fieldset>
          
          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}
          
          <button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </section>
      
      {/* Bookings section */}
      <section className="bookings-section">
        <h2 className="bookings-title">My Bookings</h2>
        {bookings.length === 0 ? (
          <p className="page-message">No bookings yet.</p>
        ) : (
          <div className="bookings-grid">
            {bookings.map((booking) => {
              const show = booking.show;
              return (
                <article key={booking.id} className="booking-card">
                  <div className="booking-card__poster">
                    {show?.posterUrl ? (
                      <img src={show.posterUrl} alt="" loading="lazy" />
                    ) : (
                      <img src="/placeholder-poster.svg" alt="Poster placeholder" loading="lazy" />
                    )}
                  </div>
                  <div className="booking-card__body">
                    <header>
                      <h3>{show?.movieTitle ?? 'Show no longer available'}</h3>
                      <p className="booking-card__meta">
                        {show ? (
                          <>
                            <span>
                              {show.theatreName}
                              {show.location ? <small className="theatre-location"> · {show.location}</small> : null}
                            </span>
                            <span>•</span>
                            <span>{show.showDate} · {show.showTime}</span>
                          </>
                        ) : (
                          <span>Details unavailable</span>
                        )}
                      </p>
                    </header>
                    <dl className="booking-card__details">
                      <div>
                        <dt>Seats</dt>
                        <dd>{booking.seats.join(', ')}</dd>
                      </div>
                      <div>
                        <dt>Total</dt>
                        <dd>₹{Math.round(booking.totalPrice)}</dd>
                      </div>
                      <div>
                        <dt>Booked</dt>
                        <dd>{format(booking.bookedAt)}</dd>
                      </div>
                    </dl>
                    <div className="booking-card__actions">
                      <button
                        className="secondary small"
                        onClick={() => setConfirm({ action: 'change', bookingId: booking.id, show })}
                        disabled={!show}
                      >
                        Change Seats
                      </button>
                      <button
                        className="danger small"
                        onClick={() => setConfirm({ action: 'cancel', bookingId: booking.id })}
                        disabled={cancellingId === booking.id}
                      >
                        {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
      
      {/* Confirmation dialog */}
      {confirm && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="confirm-dialog card">
            <h3>{confirm.action === 'cancel' ? 'Cancel booking?' : 'Change seats?'}</h3>
            <p className="confirm-text">
              {confirm.action === 'cancel'
                ? 'This will release your seats and remove the booking.'
                : 'We will cancel your current booking and take you to the same show to select new seats.'}
            </p>
            <div className="dialog-actions">
              <button className="secondary" onClick={() => setConfirm(null)}>
                Keep Booking
              </button>
              {confirm.action === 'cancel' ? (
                <button 
                  className="danger" 
                  onClick={() => { 
                    const id = confirm.bookingId; 
                    setConfirm(null); 
                    handleCancelBooking(id); 
                  }}
                >
                  Cancel Booking
                </button>
              ) : (
                <button 
                  className="danger" 
                  onClick={() => { 
                    const c = confirm; 
                    setConfirm(null); 
                    handleChangeSeats(c.show ?? null, c.bookingId); 
                  }}
                >
                  Continue
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
