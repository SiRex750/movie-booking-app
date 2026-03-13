// Seat layout generation utility
/**
 * Build a seat layout for a cinema show
 * Generates seat objects with position, type (standard/premium), availability, and pricing
 * 
 * @param {Object} options - Seat layout configuration
 * @param {number} options.rows - Number of rows (if no template provided)
 * @param {number} options.seatsPerRow - Seats per row (if no template provided)
 * @param {string[]} options.seatsBooked - Array of already booked seat numbers
 * @param {number} options.premiumRows - Number of premium rows (from the back)
 * @param {number[]} options.seatLayoutTemplate - Custom layout (seats per row)
 * @param {number} options.basePrice - Base price for standard seats
 * @param {number} options.premiumPrice - Additional price for premium seats
 * @returns {Array} Array of seat objects with seatNumber, isBooked, seatType, price
 */
const buildSeatLayout = ({
  rows,
  seatsPerRow,
  seatsBooked = [],
  premiumRows = 0,
  seatLayoutTemplate = [],
  basePrice = 0,
  premiumPrice = 0,
}) => {
  const layout = [];
  const bookedSet = new Set(seatsBooked);

  // Use custom template or generate uniform layout
  const template = Array.isArray(seatLayoutTemplate) && seatLayoutTemplate.length > 0
    ? seatLayoutTemplate
    : Array.from({ length: rows }, () => seatsPerRow);

  const effectiveRows = template.length;
  const premiumRowsClamped = Math.max(0, Math.min(premiumRows ?? 0, effectiveRows));
  const premiumSeatDelta = premiumPrice ?? 0;
  const baseSeatPrice = basePrice ?? 0;

  // Generate seats for each row
  template.forEach((seatCount, rowIndex) => {
    const rowLetter = String.fromCharCode(65 + rowIndex); // A, B, C, etc.
    const seatType = rowIndex >= effectiveRows - premiumRowsClamped ? 'premium' : 'standard';
    const seatPrice = baseSeatPrice + (seatType === 'premium' ? premiumSeatDelta : 0);

    for (let seatIndex = 1; seatIndex <= seatCount; seatIndex += 1) {
      const seatNumber = `${rowLetter}${seatIndex}`;
      layout.push({
        seatNumber,
        isBooked: bookedSet.has(seatNumber),
        seatType,
        price: seatPrice,
      });
    }
  });

  return layout;
};

module.exports = buildSeatLayout;

