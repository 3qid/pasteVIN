jest.mock('../models/UserSearchHistory', () => ({
  findAndCountAll: jest.fn(),
  findOne: jest.fn(),
}));

jest.mock('../models/vehicle', () => ({}));

const UserSearchHistory = require('../models/UserSearchHistory');
const historyController = require('../controllers/historyController');

function mockReqRes(params = {}, body = {}, user = { id: 1 }, query = {}) {
  const req = { params, body, user, query };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return { req, res };
}

describe('historyController', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getSearchHistory', () => {
    it('should return user search history', async () => {
      const mockHistory = [{ id: 1, vinSearched: '1HGBH41JXMN109186' }];
      UserSearchHistory.findAndCountAll.mockResolvedValue({ count: 1, rows: mockHistory });

      const { req, res } = mockReqRes();
      await historyController.getSearchHistory(req, res);

      expect(UserSearchHistory.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 1 } })
      );
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ history: mockHistory, pagination: expect.objectContaining({ total: 1 }) })
      );
    });
  });

  describe('getSearchHistoryById', () => {
    it('should return 404 if not found', async () => {
      UserSearchHistory.findOne.mockResolvedValue(null);

      const { req, res } = mockReqRes({ id: '99' });
      await historyController.getSearchHistoryById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should return the history item', async () => {
      const mockItem = { id: 1, vinSearched: '1HGBH41JXMN109186' };
      UserSearchHistory.findOne.mockResolvedValue(mockItem);

      const { req, res } = mockReqRes({ id: '1' });
      await historyController.getSearchHistoryById(req, res);

      expect(res.json).toHaveBeenCalledWith({ history: mockItem });
    });
  });

  describe('updateSearchNote', () => {
    it('should return 404 if not found', async () => {
      UserSearchHistory.findOne.mockResolvedValue(null);

      const { req, res } = mockReqRes({ id: '99' }, { userNote: 'test' });
      await historyController.updateSearchNote(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should update the note', async () => {
      const mockItem = { id: 1, userNote: 'old', save: jest.fn() };
      UserSearchHistory.findOne.mockResolvedValue(mockItem);

      const { req, res } = mockReqRes({ id: '1' }, { userNote: 'new note' });
      await historyController.updateSearchNote(req, res);

      expect(mockItem.userNote).toBe('new note');
      expect(mockItem.save).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Note updated.' }));
    });
  });

  describe('toggleFavorite', () => {
    it('should toggle isFavorite', async () => {
      const mockItem = { id: 1, isFavorite: false, save: jest.fn() };
      UserSearchHistory.findOne.mockResolvedValue(mockItem);

      const { req, res } = mockReqRes({ id: '1' });
      await historyController.toggleFavorite(req, res);

      expect(mockItem.isFavorite).toBe(true);
      expect(mockItem.save).toHaveBeenCalled();
    });
  });

  describe('deleteSearchHistory', () => {
    it('should return 404 if not found', async () => {
      UserSearchHistory.findOne.mockResolvedValue(null);

      const { req, res } = mockReqRes({ id: '99' });
      await historyController.deleteSearchHistory(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('should delete the item', async () => {
      const mockItem = { id: 1, destroy: jest.fn() };
      UserSearchHistory.findOne.mockResolvedValue(mockItem);

      const { req, res } = mockReqRes({ id: '1' });
      await historyController.deleteSearchHistory(req, res);

      expect(mockItem.destroy).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({ message: 'Search history deleted.' });
    });
  });
});
