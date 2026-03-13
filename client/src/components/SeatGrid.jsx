// Seat grid component for displaying and selecting cinema seats
import { useMemo } from 'react';

// Extract seat position number from seat string (e.g., "A5" -> 5)
const getSeatPosition = (seatNumber) => {
  const match = seatNumber.match(/(\d+)/);
  return match ? parseInt(match[0], 10) : 0;
};

const SeatGrid = ({ seats, selectedSeats, onToggle }) => {
  // Group seats by row letter (e.g., A, B, C)
  const rows = useMemo(() => {
    return seats.reduce((acc, seat) => {
      const rowLetter = seat.seatNumber.replace(/\d+$/, ''); // Remove numbers to get row letter
      acc.set(rowLetter, [...(acc.get(rowLetter) ?? []), seat]);
      return acc;
    }, new Map());
  }, [seats]);

  // Render individual seat button
  const renderSeatButton = (seat) => {
    const isSelected = selectedSeats.has(seat.seatNumber);
    
    // Build class names based on seat state
    const classNames = ['seat'];
    if (seat.seatType === 'premium') {
      classNames.push('seat--premium');
    }
    if (seat.isBooked) {
      classNames.push('seat--booked');
    }
    if (isSelected) {
      classNames.push('seat--selected');
    }

    return (
      <button
        key={seat.seatNumber}
        type="button"
        className={classNames.join(' ')}
        onClick={() => !seat.isBooked && onToggle(seat.seatNumber)}
        disabled={seat.isBooked}
        aria-pressed={isSelected}
        aria-label={`${seat.seatNumber} ${seat.seatType === 'premium' ? 'premium' : 'standard'} seat`}
      >
        {seat.seatNumber}
      </button>
    );
  };

  return (
    <div className="seat-grid" role="grid" aria-label="Auditorium seating">
      {/* Screen indicator */}
      <div className="seat-grid__screen" aria-hidden="true">
        <span className="seat-grid__screen-label">SCREEN</span>
      </div>
      
      {/* Render each row of seats */}
      {Array.from(rows.entries()).map(([rowLetter, rowSeats]) => {
        // Sort seats by position number within the row
        const orderedSeats = [...rowSeats].sort(
          (a, b) => getSeatPosition(a.seatNumber) - getSeatPosition(b.seatNumber)
        );

        return (
          <div key={rowLetter} className="seat-row" role="row" aria-label={`Row ${rowLetter}`}>
            <div className="seat-row__seats" role="presentation">
              {orderedSeats.map((seat) => {
                const slotClass = [
                  'seat-row__slot',
                  seat.seatType === 'premium' ? 'seat-row__slot--premium' : null,
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <div key={seat.seatNumber} className={slotClass} role="gridcell">
                    {renderSeatButton(seat)}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SeatGrid;
