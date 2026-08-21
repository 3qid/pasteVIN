const express = require('express');
const router = express.Router();
const historyController = require('../../controllers/historyController');
const requireAuth = require('../../middleware/requireAuth');
const { validate, noteSchema } = require('../../middleware/validate');

router.get('/', requireAuth, historyController.getSearchHistory);
router.get('/:id', requireAuth, historyController.getSearchHistoryById);
router.put('/:id/note', requireAuth, validate(noteSchema), historyController.updateSearchNote);
router.put('/:id/favorite', requireAuth, historyController.toggleFavorite);
router.delete('/:id', requireAuth, historyController.deleteSearchHistory);

module.exports = router;
