import { Router } from 'express';
import Course from '../models/Course.js';
import { requireAuth, requireCsrf } from '../middleware/auth.js';
import { courseSchema, courseUpdateSchema, mongoIdSchema, validate } from '../validators/schemas.js';

const router = Router();
router.get('/', async (req, res, next) => {
  try { return res.json(await Course.find({ active: true }).sort({ sortOrder: 1 })); }
  catch (error) { return next(error); }
});
router.post('/', requireAuth, requireCsrf, validate(courseSchema), async (req, res, next) => {
  try { const course = await Course.create(req.body); return res.status(201).json(course); }
  catch (error) { return next(error); }
});
router.patch('/:id', requireAuth, requireCsrf, validate(mongoIdSchema, 'params'), validate(courseUpdateSchema), async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    return res.json(course);
  } catch (error) { return next(error); }
});
router.delete('/:id', requireAuth, requireCsrf, validate(mongoIdSchema, 'params'), async (req, res, next) => {
  try { const course = await Course.findByIdAndDelete(req.params.id); if (!course) return res.status(404).json({ message: 'Course not found' }); return res.status(204).end(); }
  catch (error) { return next(error); }
});
export default router;
