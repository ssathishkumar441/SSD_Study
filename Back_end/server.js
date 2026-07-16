import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import itemRoutes     from './routes/items.js';
import studyLogRoutes from './routes/studylogs.js';
import markRoutes     from './routes/marks.js';
import uploadRoutes   from './routes/uploads.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// serve uploaded files as static
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/items',     itemRoutes);
app.use('/api/studylogs', studyLogRoutes);
app.use('/api/marks',     markRoutes);
app.use('/api/uploads',   uploadRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`)
    );
  })
  .catch((err) => console.error('MongoDB connection error:', err));
