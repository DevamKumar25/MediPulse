const FamilyMember = require('../models/FamilyMember');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Get all family members for current user
// @route   GET /api/family
// @access  Private
exports.getFamilyMembers = asyncHandler(async (req, res) => {
  const members = await FamilyMember.find({ user: req.user._id }).sort({ createdAt: -1 });
  return successResponse(res, members);
});

// @desc    Add a family member
// @route   POST /api/family
// @access  Private
exports.addFamilyMember = asyncHandler(async (req, res) => {
  const { name, relation, age, gender, phone } = req.body;

  if (!name || !relation || !age) {
    return errorResponse(res, 'Please provide name, relation, and age', 400);
  }

  const member = await FamilyMember.create({
    user: req.user._id,
    name,
    relation,
    age,
    gender: gender || 'Male',
    phone: phone || ''
  });

  return successResponse(res, member, 'Family member added successfully', 201);
});

// @desc    Update a family member
// @route   PUT /api/family/:id
// @access  Private
exports.updateFamilyMember = asyncHandler(async (req, res) => {
  let member = await FamilyMember.findOne({ _id: req.params.id, user: req.user._id });
  if (!member) {
    return errorResponse(res, 'Family member not found', 404);
  }

  member = await FamilyMember.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  return successResponse(res, member, 'Family member updated successfully');
});

// @desc    Delete a family member
// @route   DELETE /api/family/:id
// @access  Private
exports.deleteFamilyMember = asyncHandler(async (req, res) => {
  const member = await FamilyMember.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!member) {
    return errorResponse(res, 'Family member not found', 404);
  }

  return successResponse(res, null, 'Family member removed successfully');
});
