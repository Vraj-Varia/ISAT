const logger = require('../utils/logger');
const Drill = require('../models/Drill');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads/drills');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|mp4|avi|mov|wmv/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images and videos are allowed.'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: fileFilter
}).array('media', 10); // Allow up to 10 files

const createDrill = async (req, res) => {
  try {
    const { title, description, drill_time, location, students, civilians } = req.body;
    const uploaded_by = req.user.id;
    const uploader_role = req.user.role || 'admin';

    const mediaFiles = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        const fileType = file.mimetype.startsWith('image/') ? 'image' : 'video';
        mediaFiles.push({
          type: fileType,
          filename: file.filename,
          path: file.path,
          mimetype: file.mimetype,
          size: file.size,
          uploaded_at: new Date()
        });
      });
    }

    const auditTrail = {
      action: 'create',
      user_id: uploaded_by,
      timestamp: new Date().toISOString()
    };

    const drillDoc = await Drill.create({
      title,
      description,
      drill_time: new Date(drill_time),
      location,
      participants: {
        students: parseInt(students) || 0,
        civilians: parseInt(civilians) || 0
      },
      media: mediaFiles,
      uploaded_by,
      uploader_role,
      audit_trail: [auditTrail]
    });

    logger.info(`Drill created: ${title} by ${uploaded_by}`);
    res.status(201).json(drillDoc);
  } catch (error) {
    logger.error('Error in createDrill:', error);
    res.status(500).json({ error: 'Failed to create drill' });
  }
};

const getDrills = async (req, res) => {
  try {
    const { uploader_role, limit = 50, offset = 0 } = req.query;

    const filters = {};
    if (uploader_role) filters.uploader_role = uploader_role;

    const drills = await Drill.find(filters)
      .sort({ created_at: -1 })
      .skip(Number(offset))
      .limit(Number(limit))
      .populate('uploaded_by', 'name username');

    res.json(drills);
  } catch (error) {
    logger.error('Error in getDrills:', error);
    res.status(500).json({ error: 'Failed to fetch drills' });
  }
};

const getDrillById = async (req, res) => {
  try {
    const { id } = req.params;

    const drill = await Drill.findById(id).populate('uploaded_by', 'name username');
    if (!drill) {
      return res.status(404).json({ error: 'Drill not found' });
    }
    res.json(drill);
  } catch (error) {
    logger.error('Error in getDrillById:', error);
    res.status(500).json({ error: 'Failed to fetch drill' });
  }
};

const updateDrill = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, drill_time, location, students, civilians } = req.body;
    const user_id = req.user.id;

    const existing = await Drill.findById(id).select('uploaded_by audit_trail');
    if (!existing || existing.uploaded_by !== user_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const auditTrail = [
      ...(existing.audit_trail || []),
      {
        action: 'update',
        user_id,
        timestamp: new Date()
      }
    ];

    const updateData = {
      title,
      description,
      drill_time: drill_time ? new Date(drill_time) : undefined,
      location,
      participants: {
        students: students ? parseInt(students) : undefined,
        civilians: civilians ? parseInt(civilians) : undefined
      },
      audit_trail: auditTrail
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) delete updateData[key];
    });

    const updated = await Drill.findByIdAndUpdate(id, updateData, { new: true })
      .populate('uploaded_by', 'name username');

    if (!updated) {
      return res.status(404).json({ error: 'Drill not found' });
    }

    logger.info(`Drill updated: ${id} by ${user_id}`);
    res.json(updated);
  } catch (error) {
    logger.error('Error in updateDrill:', error);
    res.status(500).json({ error: 'Failed to update drill' });
  }
};

const deleteDrill = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const existing = await Drill.findById(id).select('uploaded_by media');
    if (!existing || existing.uploaded_by !== user_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Delete associated media files
    if (existing.media && existing.media.length > 0) {
      existing.media.forEach(file => {
        try {
          fs.unlinkSync(file.path);
        } catch (err) {
          logger.warn(`Failed to delete file ${file.path}:`, err.message);
        }
      });
    }

    await Drill.findByIdAndDelete(id);

    logger.info(`Drill deleted: ${id} by ${user_id}`);
    res.status(204).send();
  } catch (error) {
    logger.error('Error in deleteDrill:', error);
    res.status(500).json({ error: 'Failed to delete drill' });
  }
};

module.exports = {
  createDrill,
  getDrills,
  getDrillById,
  updateDrill,
  deleteDrill,
  upload
};
