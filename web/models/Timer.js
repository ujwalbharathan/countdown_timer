import mongoose from 'mongoose';

const TimerSchema = new mongoose.Schema({
  shop: { type: String, required: true, index: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['fixed', 'evergreen'], required: true },
  startDate: { type: Date },
  endDate: { type: Date },
  config: {
    textColor: { type: String, default: '#000000' },
    backgroundColor: { type: String, default: '#FFFFFF' },
    title: { type: String, default: 'Sale Ends In:' },
    position: { type: String, default: 'top' },
  },
  targeting: {
    targetType: { type: String, enum: ['all', 'product', 'collection'], default: 'all' },
    targetIds: [{ type: String }],
  },
  impressions: { type: Number, default: 0 },
});

export default mongoose.models.Timer || mongoose.model('Timer', TimerSchema);
