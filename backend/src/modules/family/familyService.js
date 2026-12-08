const FamilyMember = require('../../models/FamilyMember');
const ServiceError = require('../../utils/serviceError');

const getFamilyMembers = async (userId) => {
  return FamilyMember.find({ user: userId }).sort({ createdAt: -1 });
};

const addFamilyMember = async (userId, { name, relation, age, gender, phone }) => {
  if (!name || !relation || !age) {
    throw new ServiceError('Please provide name, relation, and age', 400);
  }

  return FamilyMember.create({
    user: userId,
    name,
    relation,
    age,
    gender: gender || 'Male',
    phone: phone || ''
  });
};

const updateFamilyMember = async (userId, id, body) => {
  let member = await FamilyMember.findOne({ _id: id, user: userId });
  if (!member) {
    throw new ServiceError('Family member not found', 404);
  }

  member = await FamilyMember.findByIdAndUpdate(id, body, {
    new: true,
    runValidators: true
  });

  return member;
};

const deleteFamilyMember = async (userId, id) => {
  const member = await FamilyMember.findOneAndDelete({ _id: id, user: userId });
  if (!member) {
    throw new ServiceError('Family member not found', 404);
  }
};

module.exports = {
  getFamilyMembers,
  addFamilyMember,
  updateFamilyMember,
  deleteFamilyMember
};
