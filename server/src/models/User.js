const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    age: {
      type: Number,
      min: 0,
      max: 120,
    },
    sex: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
    },
    city: {
      type: String,
      trim: true,
    },
    area: {
      type: String,
      trim: true,
    },
    genrePrefs: {
      type: [String],
      default: [],
      set(values) {
        if (!Array.isArray(values)) return [];
        return values.map((v) => (typeof v === 'string' ? v.trim() : '')).filter(Boolean);
      },
    },
    languagePrefs: {
      type: [String],
      default: [],
      set(values) {
        if (!Array.isArray(values)) return [];
        return values.map((v) => (typeof v === 'string' ? v.trim() : '')).filter(Boolean);
      },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.matchPassword = function matchPassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
