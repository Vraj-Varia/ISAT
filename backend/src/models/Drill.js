const mongoose = require('mongoose');

const AuditSchema = new mongoose.Schema({
  action: { type: String, required: true },
  user_id: { type: String, required: true },
  timestamp: { type: Date, required: true }
}, { _id: false });

const DrillSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  drill_time: { type: Date, required: true },
  location: { type: String, required: true },
  participants: {
    students: { type: Number, default: 0 },
    civilians: { type: Number, default: 0 }
  },
  media: [{
    type: { type: String, enum: ['image', 'video'], required: true },
    filename: { type: String, required: true },
    path: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
    uploaded_at: { type: Date, default: Date.now }
  }],
  uploaded_by: { type: String, required: true }, // User ID of uploader
  uploader_role: { type: String, enum: ['dean', 'principal', 'admin'], required: true },
  audit_trail: { type: [AuditSchema], default: [] }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Normalize JSON output: id instead of _id, remove __v
DrillSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
  }
});

module.exports = mongoose.model('Drill', DrillSchema);
