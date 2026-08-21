const axios = require('axios');

const BASE = 'https://vpic.nhtsa.dot.gov/api';
const API_BASE = 'https://api.nhtsa.gov';

exports.getYears = async (req, res) => {
  const years = [];
  for (let y = 2026; y >= 1996; y--) years.push(y);
  return res.json({ results: years });
};

exports.getMakes = async (req, res) => {
  const makes = [
    'Acura','Audi','BMW','Buick','Cadillac','Chevrolet','Chrysler',
    'Dodge','Fiat','Ford','Genesis','GMC','Honda','Hyundai',
    'Infiniti','Jaguar','Jeep','Kia','Land Rover','Lexus',
    'Lincoln','Maserati','Mazda','Mercedes-Benz','MINI','Mitsubishi',
    'Nissan','Pontiac','Porsche','Ram','Subaru','Tesla',
    'Toyota','Volkswagen','Volvo',
    'Alfa Romeo','Aston Martin','Bentley','Bugatti',
    'Ferrari','Lamborghini','Lotus','McLaren','Rolls-Royce',
    'Smart','Suzuki','Isuzu','Saab','Saturn',
  ].sort();
  return res.json({ results: makes });
};

exports.getModels = async (req, res) => {
  try {
    const { year, make } = req.params;
    const { data } = await axios.get(
      `${BASE}/vehicles/GetModelsForMakeYear/make/${encodeURIComponent(make)}/modelyear/${encodeURIComponent(year)}?format=json`
    );
    const models = (data.Results || [])
      .map((m) => ({ ModelId: m.Model_ID, ModelName: m.Model_Name }))
      .sort((a, b) => a.ModelName.localeCompare(b.ModelName));
    return res.json({ results: models });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getManufacturer = async (req, res) => {
  try {
    const { name } = req.params;
    const { data } = await axios.get(`${BASE}/vehicles/GetManufacturerDetails/${encodeURIComponent(name)}?format=json`);
    return res.json({ results: data.Results || [] });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getSafetyRatingsLookup = async (req, res) => {
  try {
    const { year, make, model } = req.params;
    const { data } = await axios.get(
      `${API_BASE}/SafetyRatings/modelyear/${encodeURIComponent(year)}/make/${encodeURIComponent(make)}/model/${encodeURIComponent(model)}?format=json`
    );
    return res.json({ results: data.Results || [] });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getSafetyRatingsDetails = async (req, res) => {
  try {
    const { vehicleId } = req.params;
    const { data } = await axios.get(
      `${API_BASE}/SafetyRatings/VehicleId/${encodeURIComponent(vehicleId)}?format=json`
    );
    return res.json({ results: data.Results || [] });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getRecalls = async (req, res) => {
  try {
    const { year, make, model } = req.params;
    const { data } = await axios.get(
      `${API_BASE}/recalls/recallsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${encodeURIComponent(year)}`
    );
    return res.json({ results: data.results || [] });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getComplaints = async (req, res) => {
  try {
    const { year, make, model } = req.params;
    const { data } = await axios.get(
      `${API_BASE}/complaints/complaintsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${encodeURIComponent(year)}`
    );
    return res.json({ results: data.results || [] });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
