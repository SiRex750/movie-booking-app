// Bookings page - view and manage user's movie bookings
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import { format } from '../utils/dateFormat';

const BookingsPage = () => {
  const { token, bookings, isLoading, refreshProfile } = useAuth();
  const { openAuthModal } = useAuthModal();
  const navigate = useNavigate();

  const [pendingBookingId, setPendingBookingId] = useState(null);
  const [pageError, setPageError] = useState(null);

  // Refresh bookings when page loads (if logged in)
  useEffect(() => {
    if (token) {
      void refreshProfile();
    }
  }, [refreshProfile, token]);

  // Cancel a booking
  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm('Cancel this booking? Your seats will be released.');
    if (!confirmed) {
      return;
    }

    setPendingBookingId(bookingId);
    setPageError(null);
    try {
      await api.delete(`/bookings/${bookingId}`);
      await refreshProfile();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message =
          typeof error.response?.data === 'object' && error.response?.data !== null
            ? error.response.data.message
            : undefined;
        setPageError(message ?? error.message ?? 'Unable to cancel booking.');
      } else if (error instanceof Error) {
        setPageError(error.message);
      } else {
        setPageError('Unable to cancel booking. Please try again.');
      }
    } finally {
      setPendingBookingId(null);
    }
  };

  // Navigate to seat selection to change seats
  const handleChangeSeats = (bookingId, showId, movieId, seats) => {
    navigate(`/movies/${movieId}/show/${showId}?bookingId=${bookingId}`, {
      state: { bookingId, seats, showId },
    });
  };

  // Show login prompt if not authenticated
  if (!token) {
    return (
      <section className="card bookings-card">
        <h2>Access your bookings</h2>
        <p>Sign in to review previous reservations and download your tickets.</p>
        <button type="button" onClick={() => openAuthModal({ mode: 'login' })}>
          Log in / Sign up
        </button>
      </section>
    );
  }

  // Show loading state
  if (isLoading) {
    return <p className="page-message">Loading your bookings…</p>;
  }

  // Show empty state
  if (bookings.length === 0) {
    return (
      <section className="card bookings-card">
        <h2>No bookings yet</h2>
        <p>Your reservations will appear here after you confirm your first booking.</p>
      </section>
    );
  }

  // Display bookings
  return (
    <section className="bookings-grid" aria-label="Booking history">
      {pageError && <p className="form-error">{pageError}</p>}
      {bookings.map((booking) => {
        const show = booking.show;
        const canModify = Boolean(show);
        const isPending = pendingBookingId === booking.id;
        
        return (
          <article key={booking.id} className="booking-card">
            {/* Movie poster */}
            <div className="booking-card__poster">
              {show?.posterUrl ? (
                <img src={show.posterUrl} alt="" loading="lazy" />
              ) : (
                <div className="booking-card__placeholder" aria-hidden="true">
                  🎬
                </div>
              )}
            </div>
            
            {/* Booking details */}
            <div className="booking-card__body">
              <header>
                <h3>{show?.movieTitle ?? 'Show no longer available'}</h3>
                <p className="booking-card__meta">
                  {show ? (
                    <>
                      <span>{show.theatreName}</span>
                      <span>•</span>
                      <span>
                        {show.showDate} · {show.showTime}
                      </span>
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
              
              {/* Action buttons */}
              <div className="booking-card__actions">
                <button
                  type="button"
                  className="secondary"
                  onClick={() => handleCancel(booking.id)}
                  disabled={isPending}
                >
                  {isPending ? 'Cancelling…' : 'Cancel booking'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    show &&
                    handleChangeSeats(booking.id, show.id, show.movieId, booking.seats)
                  }
                  disabled={!canModify || isPending}
                >
                  Change seats
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
};

export default BookingsPage;
