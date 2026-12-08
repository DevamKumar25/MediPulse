const MedicineMaster = require('../../models/MedicineMaster');
const ServiceError = require('../../utils/serviceError');

const getMedicines = async ({ search } = {}) => {
  const filter = {};

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ name: regex }, { genericName: regex }];
  }

  return MedicineMaster.find(filter).sort({ name: 1 }).limit(100);
};

const createMedicine = async (body) => {
  return MedicineMaster.create(body);
};

const updateMedicine = async (id, body) => {
  const medicine = await MedicineMaster.findByIdAndUpdate(id, body, { new: true, runValidators: true });
  if (!medicine) {
    throw new ServiceError('Medicine not found', 404);
  }
  return medicine;
};

const deleteMedicine = async (id) => {
  const medicine = await MedicineMaster.findByIdAndDelete(id);
  if (!medicine) {
    throw new ServiceError('Medicine not found', 404);
  }
};

module.exports = {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine
};
