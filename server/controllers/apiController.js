const axios = require('axios');
const Vehicle = require('../models/vehicle');
const User = require('../models/User');
const UserSearchHistory = require('../models/UserSearchHistory');
const CreditTransaction = require('../models/CreditTransaction');

const NHTSA_API_URL = 'https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues';

function extractVehicleFields(results) {
  const r = results[0] || {};
  return {
    make: r.Make || null,
    model: r.Model || null,
    year: r.ModelYear ? parseInt(r.ModelYear, 10) : null,
    trim: r.Trim || null,
    bodyClass: r.BodyClass || null,
    engine: r.DisplacementL ? `${r.DisplacementL}L` : (r.EngineCylinders ? `${r.EngineCylinders}-cyl` : null),
    driveType: r.DriveType || null,
    fuelType: r.FuelTypePrimary || null,
    transmission: r.TransmissionStyle || null,
    plantCountry: r.PlantCountry || null,
    rawDecodedData: results,
  };
}

exports.searchVIN = async (req, res) => {
  try {
    const { vin } = req.params;

    if (!vin || vin.length !== 17) {
      return res.status(400).json({ error: 'A valid 17-character VIN is required.' });
    }

    let vehicle = await Vehicle.findOne({ where: { vin } });

    if (!vehicle) {
      const response = await axios.get(`${NHTSA_API_URL}/${vin}?format=json`);
      const results = response.data.Results;

      if (!results || results.length === 0) {
        return res.status(404).json({ error: 'No data returned from NHTSA for this VIN.' });
      }

      const errorCode = results[0].ErrorCode;
      if (errorCode && errorCode !== '0') {
        return res.status(422).json({ error: 'VIN could not be decoded.', details: results[0].ErrorText });
      }

      const fields = extractVehicleFields(results);
      vehicle = await Vehicle.create({ vin, ...fields });
    }

    if (req.user) {
      const user = req.user;

      if (user.credits <= 0) {
        return res.status(403).json({ error: 'Insufficient credits.' });
      }

      user.credits -= 1;
      await user.save();

      await CreditTransaction.create({
        userId: user.id,
        amount: 1,
        type: 'debit',
        description: `VIN decode: ${vin}`,
      });

      await UserSearchHistory.create({
        userId: user.id,
        vehicleId: vehicle.id,
        vinSearched: vin,
      });
    }

    return res.json({
      vin: vehicle.vin,
      make: vehicle.make,
      model: vehicle.model,
      year: vehicle.year,
      trim: vehicle.trim,
      bodyClass: vehicle.bodyClass,
      engine: vehicle.engine,
      driveType: vehicle.driveType,
      fuelType: vehicle.fuelType,
      transmission: vehicle.transmission,
      plantCountry: vehicle.plantCountry,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
