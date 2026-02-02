const express = require('express');
const path = require('path');
const disasterController = require('../controllers/disaster');
const drillController = require('../controllers/drill');
const authController = require('../controllers/auth');
const geocodingController = require('../controllers/geocoding');
const socialMediaController = require('../controllers/socialMedia');
const browseController = require('../controllers/browse');
const resourcesController = require('../controllers/resources');
const verificationController = require('../controllers/verification');
const coursesController = require('../controllers/courses');
const { auth } = require('../middleware/auth');
const { apiLimiter, createLimiter, verificationLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Serve prediction images from output directory
router.get('/predictions/:filename', (req, res) => {
  const filename = req.params.filename;
  const outputPath = path.join(__dirname, '../output', filename);

  res.sendFile(outputPath, (err) => {
    if (err) {
      console.error('Error serving prediction image:', err);
      res.status(404).json({
        success: false,
        message: 'Prediction image not found',
        error: err.message
      });
    }
  });
});

router.use(apiLimiter);

// Authentication routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

router.post('/disasters', createLimiter, auth, disasterController.createDisaster);
router.get('/disasters', disasterController.getDisasters);
router.get('/disasters/:id', disasterController.getDisasterById);
router.put('/disasters/:id', auth, disasterController.updateDisaster);
router.delete('/disasters/:id', auth, disasterController.deleteDisaster);

router.post('/geocode', geocodingController.geocodeLocation);

router.get('/disasters/:id/social-media', socialMediaController.getSocialMediaReports);
router.get('/mock-social-media', socialMediaController.getMockSocialMedia);

router.get('/disasters/:id/resources', resourcesController.getNearbyResources);
router.post('/disasters/:id/resources', auth, resourcesController.createResource);

router.get('/disasters/:id/official-updates', browseController.getOfficialUpdates);
router.get('/official-updates/sources', browseController.getAvailableSources);
router.get('/official-updates/category/:category', browseController.getUpdatesByCategory);
router.get('/official-updates/search', browseController.searchAllUpdates);

router.post('/disasters/:id/verify-image', verificationLimiter, auth, verificationController.verifyImage);

router.post('/disasters/:id/reports', createLimiter, auth, disasterController.createReport);
router.get('/disasters/:id/reports', disasterController.getReports);

// Drill routes
router.post('/drills', createLimiter, auth, drillController.upload, drillController.createDrill);
router.get('/drills', drillController.getDrills);
router.get('/drills/:id', drillController.getDrillById);
router.put('/drills/:id', auth, drillController.updateDrill);
router.delete('/drills/:id', auth, drillController.deleteDrill);

// Course routes
router.post('/courses', createLimiter, auth, coursesController.createCourse);
router.get('/courses', coursesController.getCourses);
router.get('/courses/:id', coursesController.getCourseById);
router.put('/courses/:id', auth, coursesController.updateCourse);
router.delete('/courses/:id', auth, coursesController.deleteCourse);

module.exports = router;
