const logger = require('../utils/logger');
const Course = require('../models/Course');

const createCourse = async (req, res) => {
  try {
    const { title, description, videos } = req.body;
    const created_by = req.user.id;

    const courseDoc = await Course.create({
      title,
      description,
      videos,
      created_by
    });

    logger.info(`Course created: ${title} by ${created_by}`);
    res.status(201).json(courseDoc);
  } catch (error) {
    logger.error('Error in createCourse:', error);
    res.status(500).json({ error: 'Failed to create course' });
  }
};

const getCourses = async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const courses = await Course.find({})
      .sort({ created_at: -1 })
      .skip(Number(offset))
      .limit(Number(limit))
      .populate('created_by', 'name username');

    res.json(courses);
  } catch (error) {
    logger.error('Error in getCourses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
};

const getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findById(id).populate('created_by', 'name username');
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json(course);
  } catch (error) {
    logger.error('Error in getCourseById:', error);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
};

const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, videos } = req.body;
    const user_id = req.user.id;

    const existing = await Course.findById(id).select('created_by');
    if (!existing || existing.created_by !== user_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updateData = {
      title,
      description,
      videos,
      updated_at: new Date()
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) delete updateData[key];
    });

    const updated = await Course.findByIdAndUpdate(id, updateData, { new: true })
      .populate('created_by', 'name username');

    if (!updated) {
      return res.status(404).json({ error: 'Course not found' });
    }

    logger.info(`Course updated: ${id} by ${user_id}`);
    res.json(updated);
  } catch (error) {
    logger.error('Error in updateCourse:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const existing = await Course.findById(id).select('created_by');
    if (!existing || existing.created_by !== user_id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await Course.findByIdAndDelete(id);

    logger.info(`Course deleted: ${id} by ${user_id}`);
    res.status(204).send();
  } catch (error) {
    logger.error('Error in deleteCourse:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
};

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse
};
