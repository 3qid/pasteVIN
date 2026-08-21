const UserSearchHistory = require('../models/UserSearchHistory');
const Vehicle = require('../models/vehicle');

exports.getSearchHistory = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const offset = (page - 1) * limit;

    const { count, rows } = await UserSearchHistory.findAndCountAll({
      where: { userId: req.user.id },
      include: [{ model: Vehicle, as: 'vehicle' }],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.json({
      history: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getSearchHistoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const history = await UserSearchHistory.findOne({
      where: { id, userId: req.user.id },
      include: [{ model: Vehicle, as: 'vehicle' }],
    });

    if (!history) {
      return res.status(404).json({ error: 'Search history not found.' });
    }

    return res.json({ history });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.updateSearchNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { userNote } = req.body;

    const history = await UserSearchHistory.findOne({
      where: { id, userId: req.user.id },
    });

    if (!history) {
      return res.status(404).json({ error: 'Search history not found.' });
    }

    history.userNote = userNote;
    await history.save();

    return res.json({ message: 'Note updated.', history });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const { id } = req.params;

    const history = await UserSearchHistory.findOne({
      where: { id, userId: req.user.id },
    });

    if (!history) {
      return res.status(404).json({ error: 'Search history not found.' });
    }

    history.isFavorite = !history.isFavorite;
    await history.save();

    return res.json({ message: 'Favorite toggled.', history });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.deleteSearchHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const history = await UserSearchHistory.findOne({
      where: { id, userId: req.user.id },
    });

    if (!history) {
      return res.status(404).json({ error: 'Search history not found.' });
    }

    await history.destroy();

    return res.json({ message: 'Search history deleted.' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
