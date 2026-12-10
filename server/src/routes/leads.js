import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Lead from '../models/Lead.js';
import { requireAuth, requireCsrf } from '../middleware/auth.js';
import { leadSchema, leadUpdateSchema, mongoIdSchema, validate } from '../validators/schemas.js';

const router = Router();
const publicLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many enquiries. Please try again later.' } });
router.post('/', publicLimit, validate(leadSchema), async (req, res, next) => {
  try {
    const lead = await Lead.create(req.body);
    return res.status(201).json({ message: 'Enquiry received. The academy team will contact you.', id: lead._id });
  } catch (error) { return next(error); }
});
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const status = req.query.status;
    if (status && !['new', 'contacted', 'qualified', 'closed'].includes(status)) return res.status(400).json({ message: 'Invalid status filter.' });
    const leads = await Lead.find(status ? { status } : {}).sort({ createdAt: -1 }).limit(300);
    return res.json(leads);
  } catch (error) { return next(error); }
});
router.patch('/:id', requireAuth, requireCsrf, validate(mongoIdSchema, 'params'), validate(leadUpdateSchema), async (req, res, next) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    return res.json(lead);
  } catch (error) { return next(error); }
});
export default router;
