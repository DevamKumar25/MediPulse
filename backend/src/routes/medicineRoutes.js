const express = require('express');
const router = express.Router();
const {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine
} = require('../controllers/medicineController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getMedicines);

router.post('/', protect, authorize('partner'), createMedicine);
router.put('/:id', protect, authorize('partner'), updateMedicine);
router.delete('/:id', protect, authorize('partner'), deleteMedicine);

module.exports = router;
