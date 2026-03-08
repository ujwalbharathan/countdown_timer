import mongoose from 'mongoose';

const TimerSchema = new mongoose.Schema({
  shop: { type: String, required: true, index: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['fixed', 'evergreen'], required: true },
  startDate: { type: Date },
  endDate: { type: Date },
  evergreenTime: {
    hours: { type: Number, default: 0 },
    minutes: { type: Number, default: 0 },
  },
  config: {
    textColor: { type: String, default: '#000000' },
    backgroundColor: { type: String, default: '#FFFFFF' },
    title: { type: String, default: 'Sale Ends In:' },
    position: { type: String, default: 'top' },
    size: { type: String, default: 'medium' },
    urgency: { type: String, default: 'color_pulse' },
  },
  targeting: {
    targetType: { type: String, enum: ['all', 'product', 'collection'], default: 'all' },
    targetIds: [{ type: String }],
  },
  impressions: { type: Number, default: 0 },
});

export default mongoose.models.Timer || mongoose.model('Timer', TimerSchema);
