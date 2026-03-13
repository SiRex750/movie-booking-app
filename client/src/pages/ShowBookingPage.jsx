// Show booking page - select seats and confirm booking for a specific show
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../api';
import SeatGrid from '../components/SeatGrid';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';

const ShowBookingPage = () => {
  const { movieId = '', showId = '' } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, bookings, refreshProfile } = useAuth();
  const { openAuthModal } = useAuthModal();

  // State management
  const [show, setShow] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState(new Set());
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(null);
  const [isBooking, setIsBooking] = useState(false);
  const [lastAction, setLastAction] = useState(null);
  const [hasInitialisedSelection, setHasInitialisedSelection] = useState(false);

  // Extract booking edit info from route state or query params
  const state = (location.state ?? {});
  const bookingIdFromQuery = searchParams.get('bookingId');
  const editingBookingId = state.bookingId ?? bookingIdFromQuery ?? null;

  // Find the booking being edited
  const editingBooking = useMemo(
    () => bookings.find((entry) => entry.id === editingBookingId),
    [bookings, editingBookingId]
  );

  const editingSeats = editingBooking?.seats ?? state.seats ?? [];
  const editingShowId = editingBooking?.show?.id ?? state.showId ?? null;
  const isEditing = Boolean(editingBookingId);

  // Fetch show details
  useEffect(() => {
    const fetchShow = async () => {
      if (!showId) {
        return;
      }
      
      setHasInitialisedSelection(false);
      setSelectedSeats(new Set());
      setBooking(null);
      setLastAction(null);
      setIsLoading(true);
      setError(null);
      
      try {
        const { data } = await api.get(`/shows/${showId}`);
        
        // Redirect if movie ID doesn't match
        if (data.movieId !== movieId) {
          navigate(`/movies/${data.movieId}`);
          return;
        }
        
        setShow(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load seats right now.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchShow();
  }, [movieId, navigate, showId]);

  // Initialize seat selection if editing an existing booking
  useEffect(() => {
    if (!show || hasInitialisedSelection) {
      return;
    }

    if (isEditing && editingShowId === show.id && editingSeats.length > 0) {
      setSelectedSeats(new Set(editingSeats));
    }
    setHasInitialisedSelection(true);
  }, [editingSeats, editingShowId, hasInitialisedSelection, isEditing, show]);

  // Toggle seat selection
  const toggleSeat = (seatNumber) => {
    setSelectedSeats((prev) => {
      const next = new Set(prev);
      if (next.has(seatNumber)) {
        next.delete(seatNumber);
      } else {
        next.add(seatNumber);
      }
      return next;
    });
  };

  // Create map of seat numbers to prices
  const seatPriceMap = useMemo(() => {
    if (!show) {
      return new Map();
    }
    return new Map(show.seatLayout.map((seat) => [seat.seatNumber, seat.price]));
  }, [show]);

  const editingSeatSet = useMemo(() => new Set(editingSeats), [editingSeats]);

  // Mark editing seats as available (not booked) for selection
  const availableSeatLayout = useMemo(() => {
    if (!show) {
      return [];
    }
    if (!isEditing || editingSeatSet.size === 0 || editingShowId !== show.id) {
      return show.seatLayout;
    }
    return show.seatLayout.map((seat) =>
      editingSeatSet.has(seat.seatNumber) ? { ...seat, isBooked: false } : seat
    );
  }, [editingSeatSet, editingShowId, isEditing, show]);

  // Calculate total price for selected seats
  const totalPrice = useMemo(() => {
    if (!show) {
      return 0;
    }
    return Array.from(selectedSeats).reduce((sum, seatNumber) => {
      const seatPrice = seatPriceMap.get(seatNumber) ?? show.price;
      return sum + seatPrice;
    }, 0);
  }, [seatPriceMap, selectedSeats, show]);

  // Handle booking creation or update
  const handleBooking = async () => {
    if (!show || selectedSeats.size === 0) {
      return;
    }

    const executeBooking = async () => {
      setIsBooking(true);
      setError(null);
      
      try {
        const payload = { seats: Array.from(selectedSeats) };
        const { data } = isEditing
          ? await api.patch(`/bookings/${editingBookingId}`, payload)
          : await api.post('/bookings', {
              showId: show.id,
              ...payload,
            });
            
        setBooking(data);
        setSelectedSeats(new Set());
        setLastAction(isEditing ? 'update' : 'create');
        await refreshProfile();
        
        // Refresh show data to get updated seat availability
        const { data: refreshedShow } = await api.get(`/shows/${show.id}`);
        setShow(refreshedShow);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          const message =
            typeof err.response?.data === 'object' && err.response?.data !== null
              ? err.response.data.message
              : undefined;
          setError(message ?? err.message ?? 'Unable to confirm booking.');
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Unable to confirm booking. Please try again.');
        }
      } finally {
        setIsBooking(false);
      }
    };

    // Prompt login if not authenticated
    if (!user) {
      openAuthModal({
        mode: 'login',
        onSuccess: () => {
          void executeBooking();
        },
      });
      return;
    }

    await executeBooking();
  };

  if (isLoading) {
    return <p className="page-message">Loading seat selection…</p>;
  }

  if (error && !show) {
    return <p className="page-message">{error}</p>;
  }

  if (!show) {
    return <p className="page-message">Show not found.</p>;
  }

  return (
    <div className="show-booking">
      <div className="seat-selection">
        {/* Back button */}
        <button type="button" className="link back-button" onClick={() => navigate(`/movies/${movieId}`)}>
          ← Back to showtimes
        </button>
        
        {/* Header with show details */}
        <header className="seat-selection__header">
          <div className="show-info-card">
            <div className="show-info-main">
              <h1 className="show-title">{show.movieTitle}</h1>
              <div className="show-meta">
                <span className="meta-item">
                  <span className="meta-icon">🎭</span>
                  {show.theatreName}
                  {show.location ? <small className="theatre-location"> · {show.location}</small> : null}
                </span>
                <span className="meta-divider">•</span>
                <span className="meta-item">
                  <span className="meta-icon">📅</span>
                  {show.showDate}
                </span>
                <span className="meta-divider">•</span>
                <span className="meta-item">
                  <span className="meta-icon">🕐</span>
                  {show.showTime}
                </span>
              </div>
              {show.cast.length > 0 && (
                <p className="show-cast">
                  <span className="cast-label">Starring:</span> {show.cast.join(', ')}
                </p>
              )}
            </div>
            
            <div className="show-info-pricing">
              <div className="pricing-card">
                <div className="pricing-item">
                  <span className="pricing-label">Standard</span>
                  <span className="pricing-value">₹{Math.round(show.pricing.standard)}</span>
                </div>
                {show.pricing.premium !== show.pricing.standard && (
                  <div className="pricing-item premium">
                    <span className="pricing-label">Premium</span>
                    <span className="pricing-value">₹{Math.round(show.pricing.premium)}</span>
                  </div>
                )}
              </div>
              <div className="seats-remaining">
                <span className="seats-count">{show.availableSeats}</span>
                <span className="seats-label">seats remaining</span>
              </div>
            </div>
          </div>
          
          {isEditing && (
            <div className="editing-notice">
              <span className="notice-icon">ℹ️</span>
              You are updating an existing booking. Your current seats are preselected.
            </div>
          )}
          
          {selectedSeats.size > 0 && (
            <div className="selection-summary">
              <div className="summary-content">
                <span className="summary-seats">
                  {selectedSeats.size} seat{selectedSeats.size === 1 ? '' : 's'} selected
                </span>
                <span className="summary-total">₹{Math.round(totalPrice)}</span>
              </div>
            </div>
          )}
        </header>
        
        {/* Seat grid */}
        <div className="show-booking__layout" aria-label="Auditorium seat selection">
          <SeatGrid seats={availableSeatLayout} selectedSeats={selectedSeats} onToggle={toggleSeat} />
          
          {/* Legend */}
          <div className="show-booking__legend">
            <span className="legend-item">
              <span className="legend-swatch legend-swatch--available" /> Available
            </span>
            <span className="legend-item">
              <span className="legend-swatch legend-swatch--selected" /> Selected
            </span>
            <span className="legend-item">
              <span className="legend-swatch legend-swatch--booked" /> Booked
            </span>
            <span className="legend-item">
              <span className="legend-swatch legend-swatch--premium" /> Premium
            </span>
          </div>
        </div>
        
        {/* Error message */}
        {error && <p className="form-error">{error}</p>}
        
        {/* Success message */}
        {booking && (
          <div className="success-box">
            <p>
              {lastAction === 'update' ? 'Booking updated' : 'Booking confirmed'} for seats{' '}
              {booking.seats.join(', ')}. Total ₹{Math.round(booking.totalPrice)}.
            </p>
            <button type="button" className="secondary" onClick={() => navigate('/profile')}>
              View my bookings
            </button>
          </div>
        )}
        
        {/* Book/Update button */}
        <button type="button" onClick={handleBooking} disabled={isBooking || selectedSeats.size === 0}>
          {isBooking
            ? isEditing
              ? 'Updating…'
              : 'Booking…'
            : isEditing
              ? `Update to ${selectedSeats.size} seat${selectedSeats.size === 1 ? '' : 's'}`
              : `Book ${selectedSeats.size} seat${selectedSeats.size === 1 ? '' : 's'}`}
        </button>
      </div>
    </div>
  );
};

export default ShowBookingPage;
