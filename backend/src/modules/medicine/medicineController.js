const medicineService = require('./medicineService');
const { send } = require('../../utils/controller');

// @desc    Get master medicine list with search for autocomplete
// @route   GET /api/medicines
// @access  Public / Private
exports.getMedicines = send(async (req) => {
  const data = await medicineService.getMedicines(req.query);
  return { data };
});

// Partner CRUD
exports.createMedicine = send(async (req) => {
  const data = await medicineService.createMedicine(req.body);
  return { data, message: 'Medicine added to master list', statusCode: 201 };
});

exports.updateMedicine = send(async (req) => {
  const data = await medicineService.updateMedicine(req.params.id, req.body);
  return { data, message: 'Medicine updated' };
});

exports.deleteMedicine = send(async (req) => {
  await medicineService.deleteMedicine(req.params.id);
  return { data: null, message: 'Medicine deleted' };
});
