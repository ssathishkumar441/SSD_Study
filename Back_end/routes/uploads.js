import express  from 'express';
import multer   from 'multer';
import path     from 'path';
import fs       from 'fs';
import { fileURLToPath } from 'url';
import Upload   from '../models/Upload.js';

const __dirname  = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

// ensure uploads folder exists
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename:    (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, unique + path.extname(file.originalname).toLowerCase());
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase();
    const mime = file.mimetype;
    const ok   = /\.(jpe?g|png|gif|webp|pdf)$/.test(ext) ||
                 mime.startsWith('image/') ||
                 mime === 'application/pdf';
    ok ? cb(null, true) : cb(new Error('Only images (JPG/PNG/GIF/WEBP) and PDF files are allowed.'));
  },
});

const purgeExpired = async () => {
  try {
    const expired = await Upload.find({ expiresAt: { $lte: new Date() } });
    for (const doc of expired) {
      const fp = path.join(UPLOAD_DIR, doc.filename);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    await Upload.deleteMany({ expiresAt: { $lte: new Date() } });
  } catch (_) {}
};

// GET — purge expired, return active
router.get('/', async (_req, res) => {
  await purgeExpired();
  const uploads = await Upload.find().sort({ uploadedAt: -1 });
  res.json(uploads);
});

// POST — multer handles file, then save to DB
router.post('/', (req, res) => {
  upload.single('file')(req, res, async (err) => {
    // multer error → return JSON
    if (err) return res.status(400).json({ message: err.message });

    if (!req.file) return res.status(400).json({ message: 'No file received. Please select a file.' });

    try {
      const isImage   = req.file.mimetype.startsWith('image/');
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const doc = await Upload.create({
        name:      req.file.originalname,
        type:      isImage ? 'image' : 'pdf',
        filename:  req.file.filename,
        expiresAt,
      });
      res.status(201).json(doc);
    } catch (dbErr) {
      // remove saved file if DB fails
      const fp = path.join(UPLOAD_DIR, req.file.filename);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
      res.status(500).json({ message: dbErr.message });
    }
  });
});

// DELETE — remove file from disk + DB
router.delete('/:id', async (req, res) => {
  try {
    const doc = await Upload.findById(req.params.id);
    if (doc) {
      const fp = path.join(UPLOAD_DIR, doc.filename);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
      await doc.deleteOne();
    }
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
