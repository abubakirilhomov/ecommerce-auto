import mongoose from 'mongoose';

const dealerSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  city: String,
  address: String,
  phone: String,
  verified: Boolean,
  rating: Number,
}, {
  collection: 'dealers',
  strict: false,
  versionKey: false,
});

export const Dealer = mongoose.models.Dealer || mongoose.model('Dealer', dealerSchema);
