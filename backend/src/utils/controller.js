const asyncHandler = require('./asyncHandler');
const { successResponse, errorResponse } = require('./response');
const ServiceError = require('./serviceError');

/**
 * Runs a controller action and maps its result to the existing JSON envelope.
 * Expected domain failures are ServiceError (and subclasses such as OrderValidationError).
 * Anything else is forwarded to the global error handler, same as before.
 *
 * Action return shape: { data, message, statusCode }
 */
const send = (action) =>
  asyncHandler(async (req, res) => {
    try {
      const result = await action(req, res);
      return successResponse(res, result.data, result.message, result.statusCode);
    } catch (err) {
      if (err instanceof ServiceError) {
        return errorResponse(res, err.message, err.statusCode, null, err.code);
      }
      throw err;
    }
  });

module.exports = { send };
