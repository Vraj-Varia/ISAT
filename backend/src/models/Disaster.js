const mongoose = require('mongoose');

const AuditSchema = new mongoose.Schema({
  action: { type: String, required: true },
  user_id: { type: String, required: true },
  timestamp: { type: Date, required: true }
}, { _id: false });

const CoordinatesSchema = new mongoose.Schema({
  lat: { type: Number },
  lng: { type: Number }
}, { _id: false });

const DisasterSchema = new mongoose.Schema({
  title: { type: String, required: true },
  location_name: { type: String },
  coordinates: CoordinatesSchema,
  description: { type: String },
  tags: { type: [String], default: [] },
  owner_id: { type: String, required: true },
  audit_trail: { type: [AuditSchema], default: [] }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

// Normalize JSON output: id instead of _id, remove __v
DisasterSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
  }
});

module.exports = mongoose.model('Disaster', DisasterSchema);


