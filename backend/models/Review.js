import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  id: { type: String, unique: true, sparse: true },
  carId: { type: String, required: true, index: true },
  userId: { type: String, index: true },
  author: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  text: { type: String, required: true, maxlength: 2000 },
  createdAt: { type: String, default: () => new Date().toISOString() },
}, {
  collection: 'reviews',
  strict: false,
  versionKey: false,
});

export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
