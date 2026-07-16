import mongoose from 'mongoose';

const markSchema = new mongoose.Schema(
  {
    testType:       { type: String, required: true },
    testName:       { type: String, required: true },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    mark:           { type: Number, required: true },   // correctAnswers × 1.5
    date:           { type: Date,   default: Date.now },
    remarks:        { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Mark', markSchema);
