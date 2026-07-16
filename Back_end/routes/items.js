import express from 'express';
import Item from '../models/Item.js';

const router = express.Router();

// GET all
router.get('/', async (req, res) => {
  const items = await Item.find();
  res.json(items);
});

// GET by id
router.get('/:id', async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
});

// POST create
router.post('/', async (req, res) => {
  const item = await Item.create(req.body);
  res.status(201).json(item);
});

// PUT update
router.put('/:id', async (req, res) => {
  const item = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
});

// DELETE
router.delete('/:id', async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

export default router;
