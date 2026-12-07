import mongoose from 'mongoose';

const carSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  dealerId: { type: String, index: true },
  brand: String,
  model: String,
  year: Number,
  priceUZS: Number,
  priceUSD: Number,
  images: [String],
  angles: mongoose.Schema.Types.Mixed,
  specs: mongoose.Schema.Types.Mixed,
  views: { type: Number, default: 0 },
  createdAt: String,
}, {
  collection: 'cars',
  strict: false,
  versionKey: false,
});

export const Car = mongoose.models.Car || mongoose.model('Car', carSchema);
