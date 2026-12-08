const familyService = require('./familyService');
const { send } = require('../../utils/controller');

// @desc    Get all family members for current user
// @route   GET /api/family
// @access  Private
exports.getFamilyMembers = send(async (req) => {
  const data = await familyService.getFamilyMembers(req.user._id);
  return { data };
});

// @desc    Add a family member
// @route   POST /api/family
// @access  Private
exports.addFamilyMember = send(async (req) => {
  const data = await familyService.addFamilyMember(req.user._id, req.body);
  return { data, message: 'Family member added successfully', statusCode: 201 };
});

// @desc    Update a family member
// @route   PUT /api/family/:id
// @access  Private
exports.updateFamilyMember = send(async (req) => {
  const data = await familyService.updateFamilyMember(req.user._id, req.params.id, req.body);
  return { data, message: 'Family member updated successfully' };
});

// @desc    Delete a family member
// @route   DELETE /api/family/:id
// @access  Private
exports.deleteFamilyMember = send(async (req) => {
  await familyService.deleteFamilyMember(req.user._id, req.params.id);
  return { data: null, message: 'Family member removed successfully' };
});
