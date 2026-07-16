import express from 'express';
import Mark from '../models/Mark.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const marks = await Mark.find().sort({ createdAt: -1 });
  res.json(marks);
});

router.post('/', async (req, res) => {
  try {
    const mark = await Mark.create(req.body);
    res.status(201).json(mark);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  await Mark.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

export default router;
