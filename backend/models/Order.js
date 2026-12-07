import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  carId: { type: String, index: true },
  dealerId: { type: String, index: true },
  customerName: String,
  customerPhone: String,
  type: String,
  status: { type: String, default: 'pending' },
  createdAt: String,
}, {
  collection: 'orders',
  strict: false,
  versionKey: false,
});

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
