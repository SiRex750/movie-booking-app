// Simple date formatter
// Takes ugly date strings like "2025-11-11T10:30:00.000Z" 
// and makes them pretty like "Nov 11, 2025, 10:30 AM"

export const format = (isoDate) => {
  // Try to create a Date object from the string
  const date = new Date(isoDate);
  
  // If date is invalid, just return the original string
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  // Use browser's built-in formatter to make it look nice
  // This automatically adjusts to user's language and timezone
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',  // Shows like "Nov 11, 2025"
    timeStyle: 'short',   // Shows like "10:30 AM"
  }).format(date);
};
