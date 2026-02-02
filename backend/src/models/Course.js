const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  videos: [{
    title: { type: String, required: true },
    url: { type: String, required: true }
  }],
  created_by: { type: String, required: true }, // User ID of creator
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

// Normalize JSON output: id instead of _id, remove __v
CourseSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
  }
});

module.exports = mongoose.model('Course', CourseSchema);
