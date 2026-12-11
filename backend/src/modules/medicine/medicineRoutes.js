const express = require('express');
const router = express.Router();
const {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine
} = require('./medicineController');
const { protect, authorize } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');

router.get('/', getMedicines);

router.post('/', protect, authorize('partner'), idempotency(), createMedicine);
router.put('/:id', protect, authorize('partner'), updateMedicine);
router.delete('/:id', protect, authorize('partner'), deleteMedicine);

module.exports = router;
