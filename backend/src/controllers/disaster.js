// const supabase = require('../services/supabase');
const logger = require('../utils/logger');
const { extractLocationFromDescription } = require('../services/gemini');
const { geocodeLocation } = require('../services/maps');
const Disaster = require('../models/Disaster');
const Report = require('../models/Report');

const createDisaster = async (req, res) => {
  try {
    const { title, location_name, description, tags } = req.body;
    const owner_id = req.user.id;

    // Extract location from description if location_name not provided
    let finalLocationName = location_name;
    if (!location_name && description) {
      try {
        finalLocationName = await extractLocationFromDescription(description);
      } catch (error) {
        logger.warn('Failed to extract location from description:', error.message);
      }
    }

    // Geocode location
    let coordinates = null;
    if (finalLocationName) {
      try {
        coordinates = await geocodeLocation(finalLocationName);
      } catch (error) {
        logger.warn('Failed to geocode location:', error.message);
      }
    }

    const auditTrail = {
      action: 'create',
      user_id: owner_id,
      timestamp: new Date().toISOString()
    };

    const disasterDoc = await Disaster.create({
      title,
      location_name: finalLocationName,
      coordinates: coordinates || undefined,
      description,
      tags: tags || [],
      owner_id,
      audit_trail: [auditTrail]
    });

    // Emit real-time update
    req.io.emit('disaster_created', disasterDoc);

    logger.info(`Disaster created: ${title} by ${owner_id}`);
    res.status(201).json(disasterDoc);
  } catch (error) {
    logger.error('Error in createDisaster:', error);
    res.status(500).json({ error: 'Failed to create disaster' });
  }
};

const getDisasters = async (req, res) => {
  try {
    const { tag, owner_id, limit = 50, offset = 0 } = req.query;

    const filters = {};
    if (tag) filters.tags = tag;
    if (owner_id) filters.owner_id = owner_id;

    const disasters = await Disaster.find(filters)
      .sort({ created_at: -1 })
      .skip(Number(offset))
      .limit(Number(limit));

    res.json(disasters);
  } catch (error) {
    logger.error('Error in getDisasters:', error);
    res.status(500).json({ error: 'Failed to fetch disasters' });
  }
};

const getDisasterById = async (req, res) => {
  try {
    const { id } = req.params;

    const disaster = await Disaster.findById(id);
    if (!disaster) {
      return res.status(404).json({ error: 'Disaster not found' });
    }
    res.json(disaster);
  } catch (error) {
    logger.error('Error in getDisasterById:', error);
    res.status(500).json({ error: 'Failed to fetch disaster' });
  }
};

const updateDisaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, location_name, description, tags } = req.body;
    const user_id = req.user.id;

    const existing = await Disaster.findById(id).select('owner_id audit_trail');
    if (!existing || existing.owner_id !== user_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Geocode new location if provided
    let coordinates = null;
    if (location_name) {
      try {
        coordinates = await geocodeLocation(location_name);
      } catch (error) {
        logger.warn('Failed to geocode location:', error.message);
      }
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
      location_name,
      description,
      tags: tags || [],
      audit_trail: auditTrail
    };

    if (coordinates) {
      updateData.coordinates = coordinates;
    }

    const updated = await Disaster.findByIdAndUpdate(id, updateData, { new: true });
    if (!updated) {
      return res.status(404).json({ error: 'Disaster not found' });
    }

    // Emit real-time update
    req.io.emit('disaster_updated', updated);

    logger.info(`Disaster updated: ${id} by ${user_id}`);
    res.json(updated);
  } catch (error) {
    logger.error('Error in updateDisaster:', error);
    res.status(500).json({ error: 'Failed to update disaster' });
  }
};

const deleteDisaster = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const existingDel = await Disaster.findById(id).select('owner_id');
    if (!existingDel || existingDel.owner_id !== user_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Disaster.findByIdAndDelete(id);

    // Emit real-time update
    req.io.emit('disaster_deleted', { id });

    logger.info(`Disaster deleted: ${id} by ${user_id}`);
    res.status(204).send();
  } catch (error) {
    logger.error('Error in deleteDisaster:', error);
    res.status(500).json({ error: 'Failed to delete disaster' });
  }
};

const createReport = async (req, res) => {
  try {
    const { id: disaster_id } = req.params;
    const { content, image_url } = req.body;
    const user_id = req.user.id;

    const reportDoc = await Report.create({
      disaster_id,
      user_id,
      content,
      image_url,
      verification_status: 'pending'
    });

    logger.info(`Report created for disaster ${disaster_id} by ${user_id}`);
    res.status(201).json(reportDoc);
  } catch (error) {
    logger.error('Error in createReport:', error);
    res.status(500).json({ error: 'Failed to create report' });
  }
};

const getReports = async (req, res) => {
  try {
    const { id: disaster_id } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const reports = await Report.find({ disaster_id })
      .sort({ created_at: -1 })
      .skip(Number(offset))
      .limit(Number(limit));
    res.json(reports);
  } catch (error) {
    logger.error('Error in getReports:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

module.exports = {
  createDisaster,
  getDisasters,
  getDisasterById,
  updateDisaster,
  deleteDisaster,
  createReport,
  getReports
};