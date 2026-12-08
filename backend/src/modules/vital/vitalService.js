const Vital = require('../../models/Vital');
const ServiceError = require('../../utils/serviceError');

const getVitals = async (userId, { type } = {}) => {
  const filter = { user: userId };

  if (type && type !== 'All') {
    filter.type = type;
  }

  return Vital.find(filter).sort({ recordedAt: 1 });
};

const addVital = async (userId, { type, value, recordedAt, notes }) => {
  if (!type || !value) {
    throw new ServiceError('Please provide vital type and value', 400);
  }

  let numericValue = 0;
  let secondaryNumericValue = null;
  let unit = 'units';

  if (type === 'Blood Pressure') {
    unit = 'mmHg';
    const parts = value.toString().split('/');
    numericValue = parseInt(parts[0], 10) || 120;
    secondaryNumericValue = parseInt(parts[1], 10) || 80;
  } else if (type === 'Blood Sugar') {
    unit = 'mg/dL';
    numericValue = parseFloat(value) || 100;
  } else if (type === 'Weight') {
    unit = 'kg';
    numericValue = parseFloat(value) || 70;
  } else if (type === 'Heart Rate') {
    unit = 'bpm';
    numericValue = parseInt(value, 10) || 72;
  } else if (type === 'SpO2') {
    unit = '%';
    numericValue = parseInt(value.toString().replace('%', ''), 10) || 98;
  }

  return Vital.create({
    user: userId,
    type,
    value: value.toString(),
    numericValue,
    secondaryNumericValue,
    unit,
    recordedAt: recordedAt || new Date(),
    notes: notes || ''
  });
};

const deleteVital = async (userId, id) => {
  const vital = await Vital.findOneAndDelete({ _id: id, user: userId });
  if (!vital) {
    throw new ServiceError('Vital record not found', 404);
  }
};

module.exports = {
  getVitals,
  addVital,
  deleteVital
};
