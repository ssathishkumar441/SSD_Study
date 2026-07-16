import mongoose from 'mongoose';

const studyLogSchema = new mongoose.Schema(
  {
    currentDateTime: { type: Date, required: true },
    manualDateTime:  { type: Date },
    subject:         { type: String, required: true },
    subcategory:     { type: String, required: true },
    remarks:         { type: String },
    timeLog:         { type: String, required: true },
    hoursSpent:      { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('StudyLog', studyLogSchema);
