import mongoose from 'mongoose';
const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, match: /^[0-9]{10}$/ },
  email: { type: String, trim: true, lowercase: true, maxlength: 254 },
  course: { type: String, trim: true, maxlength: 160 },
  profile: { type: String, trim: true, maxlength: 100 },
  source: { type: String, default: 'website', maxlength: 80 },
  status: { type: String, enum: ['new', 'contacted', 'qualified', 'closed'], default: 'new' },
  notes: { type: String, default: '', maxlength: 2000 },
}, { timestamps: true, strict: 'throw' });
export default mongoose.model('Lead', leadSchema);
