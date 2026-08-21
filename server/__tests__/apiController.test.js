const axios = require('axios');

jest.mock('axios');

jest.mock('../models/vehicle', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));

jest.mock('../models/User', () => ({
  findByPk: jest.fn(),
}));

jest.mock('../models/UserSearchHistory', () => ({
  create: jest.fn(),
}));

jest.mock('../models/CreditTransaction', () => ({
  create: jest.fn(),
}));

const Vehicle = require('../models/vehicle');
const User = require('../models/User');
const UserSearchHistory = require('../models/UserSearchHistory');
const CreditTransaction = require('../models/CreditTransaction');
const { searchVIN } = require('../controllers/apiController');

function mockReqRes(params = {}, user = null) {
  const req = { params, user };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return { req, res };
}

const NHTSA_MOCK_RESPONSE = {
  data: {
    Results: [
      {
        ErrorCode: '0',
        Make: 'Toyota',
        Model: 'Camry',
        ModelYear: '2020',
        Trim: 'SE',
        BodyClass: 'Sedan',
        DisplacementL: '2.5',
        DriveType: 'FWD',
        FuelTypePrimary: 'Gasoline',
        TransmissionStyle: 'Automatic',
        PlantCountry: 'United States',
      },
    ],
  },
};

describe('searchVIN Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('VIN validation', () => {
    it('should return 400 if VIN is missing', async () => {
      const { req, res } = mockReqRes({});
      await searchVIN(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'A valid 17-character VIN is required.' });
    });

    it('should return 400 if VIN is not 17 characters', async () => {
      const { req, res } = mockReqRes({ vin: '12345' });
      await searchVIN(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'A valid 17-character VIN is required.' });
    });
  });

  describe('Database cache hit', () => {
    it('should return vehicle from DB if already cached', async () => {
      const cachedVehicle = {
        vin: '1HGBH41JXMN109186',
        make: 'Honda',
        model: 'Civic',
        year: 1991,
        trim: 'DX',
        bodyClass: 'Sedan',
        engine: '1.6L',
        driveType: 'FWD',
        fuelType: 'Gasoline',
        transmission: 'Manual',
        plantCountry: 'United States',
      };

      Vehicle.findOne.mockResolvedValue(cachedVehicle);

      const { req, res } = mockReqRes({ vin: '1HGBH41JXMN109186' });
      await searchVIN(req, res);

      expect(Vehicle.findOne).toHaveBeenCalledWith({ where: { vin: '1HGBH41JXMN109186' } });
      expect(axios.get).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(cachedVehicle);
    });
  });

  describe('External API fetch', () => {
    it('should call NHTSA API and create vehicle if not in DB', async () => {
      Vehicle.findOne.mockResolvedValue(null);
      axios.get.mockResolvedValue(NHTSA_MOCK_RESPONSE);
      Vehicle.create.mockResolvedValue({
        vin: '1HGBH41JXMN109186',
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        trim: 'SE',
        bodyClass: 'Sedan',
        engine: '2.5L',
        driveType: 'FWD',
        fuelType: 'Gasoline',
        transmission: 'Automatic',
        plantCountry: 'United States',
      });

      const { req, res } = mockReqRes({ vin: '1HGBH41JXMN109186' });
      await searchVIN(req, res);

      expect(axios.get).toHaveBeenCalledWith(
        'https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/1HGBH41JXMN109186?format=json'
      );
      expect(Vehicle.create).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalled();
    });

    it('should return 422 if NHTSA returns error code', async () => {
      Vehicle.findOne.mockResolvedValue(null);
      axios.get.mockResolvedValue({
        data: {
          Results: [{ ErrorCode: '6', ErrorText: 'Invalid VIN' }],
        },
      });

      const { req, res } = mockReqRes({ vin: '1HGBH41JXMN109186' });
      await searchVIN(req, res);

      expect(res.status).toHaveBeenCalledWith(422);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ error: 'VIN could not be decoded.' })
      );
    });
  });

  describe('Authenticated user (with credits)', () => {
    it('should deduct 1 credit and create history + transaction', async () => {
      const mockUser = {
        id: 1,
        credits: 20,
        save: jest.fn(),
      };

      const cachedVehicle = {
        vin: '1HGBH41JXMN109186',
        make: 'Honda',
        model: 'Civic',
        year: 1991,
        trim: 'DX',
        bodyClass: 'Sedan',
        engine: '1.6L',
        driveType: 'FWD',
        fuelType: 'Gasoline',
        transmission: 'Manual',
        plantCountry: 'United States',
      };

      Vehicle.findOne.mockResolvedValue(cachedVehicle);
      CreditTransaction.create.mockResolvedValue({});
      UserSearchHistory.create.mockResolvedValue({});

      const { req, res } = mockReqRes({ vin: '1HGBH41JXMN109186' }, mockUser);
      await searchVIN(req, res);

      expect(mockUser.credits).toBe(19);
      expect(mockUser.save).toHaveBeenCalled();
      expect(CreditTransaction.create).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 1, amount: 1, type: 'debit' })
      );
      expect(UserSearchHistory.create).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 1, vehicleId: cachedVehicle.id })
      );
      expect(res.json).toHaveBeenCalled();
    });

    it('should return 403 if user has 0 credits', async () => {
      const mockUser = { id: 1, credits: 0, save: jest.fn() };
      const cachedVehicle = { vin: '1HGBH41JXMN109186', id: 1 };

      Vehicle.findOne.mockResolvedValue(cachedVehicle);

      const { req, res } = mockReqRes({ vin: '1HGBH41JXMN109186' }, mockUser);
      await searchVIN(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ error: 'Insufficient credits.' });
      expect(mockUser.save).not.toHaveBeenCalled();
    });
  });

  describe('Unauthenticated user', () => {
    it('should still return vehicle data without deducting credits', async () => {
      const cachedVehicle = {
        vin: '1HGBH41JXMN109186',
        make: 'Honda',
        model: 'Civic',
        year: 1991,
        trim: 'DX',
        bodyClass: 'Sedan',
        engine: '1.6L',
        driveType: 'FWD',
        fuelType: 'Gasoline',
        transmission: 'Manual',
        plantCountry: 'United States',
      };

      Vehicle.findOne.mockResolvedValue(cachedVehicle);

      const { req, res } = mockReqRes({ vin: '1HGBH41JXMN109186' }, null);
      await searchVIN(req, res);

      expect(UserSearchHistory.create).not.toHaveBeenCalled();
      expect(CreditTransaction.create).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(cachedVehicle);
    });
  });

  describe('Error handling', () => {
    it('should return 500 if NHTSA API call fails', async () => {
      Vehicle.findOne.mockResolvedValue(null);
      axios.get.mockRejectedValue(new Error('Network Error'));

      const { req, res } = mockReqRes({ vin: '1HGBH41JXMN109186' });
      await searchVIN(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Network Error' });
    });
  });
});
