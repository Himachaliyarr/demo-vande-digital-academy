import mongoose from 'mongoose';
const courseSchema = new mongoose.Schema({
  slug: { type: String, unique: true, required: true, match: /^[a-z0-9-]+$/ },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  eyebrow: { type: String, trim: true, maxlength: 100 },
  duration: { type: String, trim: true, maxlength: 100 },
  mode: { type: String, trim: true, maxlength: 100 },
  fee: { type: String, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 3000 },
  skills: [{ type: String, trim: true, maxlength: 200 }],
  tools: [{ type: String, trim: true, maxlength: 100 }],
  active: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0, min: 0, max: 10000 },
}, { timestamps: true, strict: 'throw' });
export default mongoose.model('Course', courseSchema);
