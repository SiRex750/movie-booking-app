const mongoose = require('mongoose');

const showSchema = new mongoose.Schema(
  {
    movieId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    movieTitle: {
      type: String,
      required: true,
      trim: true,
    },
    posterUrl: {
      type: String,
      default: '',
      trim: true,
    },
    language: {
      type: String,
      default: 'English',
      trim: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    runtimeMinutes: {
      type: Number,
      default: 120,
      min: 30,
    },
    genre: {
      type: String,
      default: 'Drama',
      trim: true,
    },
    synopsis: {
      type: String,
      default: '',
      trim: true,
    },
    cast: {
      type: [String],
      default: [],
      set(value) {
        if (!Array.isArray(value)) {
          return [];
        }
        return value
          .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
          .filter((entry) => entry.length > 0);
      },
    },
    theatreName: {
      type: String,
      required: true,
      trim: true,
    },
    // New: theatre location (district/area). For now we store a simple string (e.g., 'Koramangala')
    location: {
      type: String,
      default: '',
      trim: true,
    },
    showDate: {
      type: String,
      required: true,
    },
    showTime: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      default: 12,
    },
    premiumPrice: {
      type: Number,
      default: 4,
      min: 0,
    },
    rows: {
      type: Number,
      default: 5,
      min: 1,
    },
    seatsPerRow: {
      type: Number,
      default: 8,
      min: 1,
    },
    seatLayoutTemplate: {
      type: [Number],
      default: [],
      validate: {
        validator(value) {
          return Array.isArray(value) ? value.every((count) => Number.isInteger(count) && count > 0) : true;
        },
        message: 'Seat layout template must be an array of positive integers',
      },
    },
    premiumRows: {
      type: Number,
      default: 0,
      min: 0,
    },
    seatsBooked: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

showSchema.virtual('totalSeats').get(function computeTotalSeats() {
  if (Array.isArray(this.seatLayoutTemplate) && this.seatLayoutTemplate.length > 0) {
    return this.seatLayoutTemplate.reduce((sum, count) => sum + count, 0);
  }
  return this.rows * this.seatsPerRow;
});

showSchema.virtual('effectiveRows').get(function computeEffectiveRows() {
  if (Array.isArray(this.seatLayoutTemplate) && this.seatLayoutTemplate.length > 0) {
    return this.seatLayoutTemplate.length;
  }
  return this.rows;
});

showSchema.virtual('layoutConfig').get(function layoutConfig() {
  if (Array.isArray(this.seatLayoutTemplate) && this.seatLayoutTemplate.length > 0) {
    return this.seatLayoutTemplate;
  }
  return Array.from({ length: this.rows }, () => this.seatsPerRow);
});

module.exports = mongoose.model('Show', showSchema);
