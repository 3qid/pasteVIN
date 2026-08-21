const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = 'test_secret_key';

jest.mock('../models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findByPk: jest.fn(),
}));

jest.mock('google-auth-library', () => {
  return {
    OAuth2Client: jest.fn().mockImplementation(() => ({
      verifyIdToken: jest.fn(),
    })),
  };
});

const User = require('../models/User');
const { OAuth2Client } = require('google-auth-library');
const authController = require('../controllers/authController');

function mockReqRes(body = {}, cookies = {}, headers = {}) {
  const req = { body, cookies, headers };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    cookie: jest.fn().mockReturnThis(),
    clearCookie: jest.fn().mockReturnThis(),
  };
  return { req, res };
}

describe('authController', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    it('should return 400 if email is missing', async () => {
      const { req, res } = mockReqRes({ password: '123456' });
      await authController.signup(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 400 if password is missing', async () => {
      const { req, res } = mockReqRes({ email: 'test@test.com' });
      await authController.signup(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 409 if email already exists', async () => {
      User.findOne.mockResolvedValue({ id: 1, email: 'test@test.com' });
      const { req, res } = mockReqRes({ email: 'test@test.com', password: '123456' });
      await authController.signup(req, res);
      expect(res.status).toHaveBeenCalledWith(409);
    });

    it('should create user and return 201 on success', async () => {
      User.findOne.mockResolvedValue(null);
      User.create.mockResolvedValue({ id: 1, username: 'test', email: 'test@test.com', credits: 20 });
      const { req, res } = mockReqRes({ username: 'test', email: 'test@test.com', password: '123456' });
      await authController.signup(req, res);
      expect(User.create).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Signup successful.' }));
    });
  });

  describe('login', () => {
    it('should return 400 if email or password missing', async () => {
      const { req, res } = mockReqRes({ email: 'test@test.com' });
      await authController.login(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('should return 401 if user not found', async () => {
      User.findOne.mockResolvedValue(null);
      const { req, res } = mockReqRes({ email: 'test@test.com', password: '123456' });
      await authController.login(req, res);
      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('should return 401 if password does not match', async () => {
      const hashed = await bcrypt.hash('wrong', 10);
      User.findOne.mockResolvedValue({ id: 1, email: 'test@test.com', password: hashed });
      const { req, res } = mockReqRes({ email: 'test@test.com', password: '123456' });
      await authController.login(req, res);
      expect(res.status).toHaveBeenCalledWith(401);
    });

    it('should return token on successful login', async () => {
      const hashed = await bcrypt.hash('123456', 10);
      User.findOne.mockResolvedValue({ id: 1, email: 'test@test.com', password: hashed, username: 'test', credits: 20, authProvider: 'email' });
      const { req, res } = mockReqRes({ email: 'test@test.com', password: '123456' });
      await authController.login(req, res);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Login successful.' }));
      expect(res.cookie).toHaveBeenCalled();
    });
  });

  describe('getMe', () => {
    it('should return user info', async () => {
      const { req, res } = mockReqRes({}, {}, {});
      req.user = { id: 1, username: 'test', email: 'test@test.com', credits: 20 };
      await authController.getMe(req, res);
      expect(res.json).toHaveBeenCalledWith({ user: { id: 1, username: 'test', email: 'test@test.com', credits: 20 } });
    });
  });

  describe('logout', () => {
    it('should clear cookie and return message', async () => {
      const { req, res } = mockReqRes();
      authController.logout(req, res);
      expect(res.clearCookie).toHaveBeenCalledWith('token');
      expect(res.json).toHaveBeenCalledWith({ message: 'Logged out.' });
    });
  });
});
