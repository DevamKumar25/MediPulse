const express = require('express');
const router = express.Router();
const asyncHandler = require('../../utils/asyncHandler');
const { successResponse } = require('../../utils/response');
const devService = require('./devService');

router.post('/emit-test', asyncHandler(async (req, res) => {
  const data = await devService.emitTest(req.body);
  return successResponse(res, data, 'Real-time test event emitted successfully!');
}));

module.exports = router;
