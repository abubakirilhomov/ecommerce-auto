import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  email: { type: String, index: true },
  role: { type: String, enum: ['client', 'dealer'], default: 'client' },
  dealerId: { type: String, default: null },
}, {
  collection: 'users',
  strict: false,
  versionKey: false,
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
