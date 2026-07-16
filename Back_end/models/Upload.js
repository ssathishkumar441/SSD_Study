import mongoose from 'mongoose';

const uploadSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  type:       { type: String, required: true },  // 'image' | 'pdf'
  filename:   { type: String, required: true },  // saved filename on disk
  expiresAt:  { type: Date,   required: true },  // uploadedAt + 24h
  uploadedAt: { type: Date,   default: Date.now },
});

export default mongoose.model('Upload', uploadSchema);
