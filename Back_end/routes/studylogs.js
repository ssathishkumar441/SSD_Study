import express from 'express';
import StudyLog from '../models/StudyLog.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const logs = await StudyLog.find().sort({ createdAt: -1 });
  res.json(logs);
});

router.post('/', async (req, res) => {
  try {
    const log = await StudyLog.create(req.body);
    res.status(201).json(log);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  await StudyLog.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

export default router;
