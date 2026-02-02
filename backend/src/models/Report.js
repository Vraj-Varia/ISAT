const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema({
  disaster_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Disaster', required: true },
  user_id: { type: String, required: true },
  content: { type: String, required: true },
  image_url: { type: String },
  verification_status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

ReportSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    ret.id = ret._id;
    delete ret._id;
  }
});

module.exports = mongoose.model('Report', ReportSchema);


