const express = require('express');
const router = express.Router();
const nhtsaController = require('../../controllers/nhtsaController');

router.get('/years', nhtsaController.getYears);
router.get('/makes', nhtsaController.getMakes);
router.get('/models/:year/:make', nhtsaController.getModels);
router.get('/manufacturer/:name', nhtsaController.getManufacturer);
router.get('/safety-ratings/:year/:make/:model', nhtsaController.getSafetyRatingsLookup);
router.get('/safety-ratings/vehicle/:vehicleId', nhtsaController.getSafetyRatingsDetails);
router.get('/recalls/:year/:make/:model', nhtsaController.getRecalls);
router.get('/complaints/:year/:make/:model', nhtsaController.getComplaints);

module.exports = router;
