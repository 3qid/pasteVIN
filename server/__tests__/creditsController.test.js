jest.mock('../models/User', () => ({
  findByPk: jest.fn(),
}));

jest.mock('../models/CreditTransaction', () => ({
  create: jest.fn(),
  findAll: jest.fn(),
}));

const User = require('../models/User');
const CreditTransaction = require('../models/CreditTransaction');
const creditsController = require('../controllers/creditsController');

function mockReqRes(body = {}, user = { id: 1 }) {
  const req = { body, user };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return { req, res };
}

describe('creditsController', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getCreditBalance', () => {
    it('should return credit balance', async () => {
      User.findByPk.mockResolvedValue({ id: 1, credits: 15 });

      const { req, res } = mockReqRes();
      await creditsController.getCreditBalance(req, res);

      expect(res.json).toHaveBeenCalledWith({ credits: 15 });
    });
  });

  describe('getCreditHistory', () => {
    it('should return transaction history', async () => {
      const mockTx = [{ id: 1, type: 'debit', amount: 1 }];
      CreditTransaction.findAll.mockResolvedValue(mockTx);

      const { req, res } = mockReqRes();
      await creditsController.getCreditHistory(req, res);

      expect(res.json).toHaveBeenCalledWith({ transactions: mockTx });
    });
  });

  describe('addCredits', () => {
    it('should return 400 if amount invalid', async () => {
      const { req, res } = mockReqRes({ amount: -5 });
      await creditsController.addCredits(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 400 if amount missing', async () => {
      const { req, res } = mockReqRes({});
      await creditsController.addCredits(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should add credits and return new balance', async () => {
      const mockUser = { id: 1, credits: 20, save: jest.fn() };
      User.findByPk.mockResolvedValue(mockUser);
      CreditTransaction.create.mockResolvedValue({});

      const { req, res } = mockReqRes({ amount: 10 });
      await creditsController.addCredits(req, res);

      expect(mockUser.credits).toBe(30);
      expect(mockUser.save).toHaveBeenCalled();
      expect(CreditTransaction.create).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 1, amount: 10, type: 'credit' })
      );
      expect(res.json).toHaveBeenCalledWith({ message: '10 credits added.', credits: 30 });
    });
  });
});
