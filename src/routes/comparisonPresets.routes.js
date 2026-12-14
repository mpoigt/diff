'use strict';

const express = require('express');
const controller = require('../controllers/comparisonPresets.controller');
const validate = require('../middleware/validate');
const schemas = require('../validation/comparisonPreset.schemas');
const { idParam } = require('../validation/common');
const { authenticate } = require('../middleware/authenticate');
const { userLimiter, writeLimiter } = require('../middleware/rateLimiters');

const router = express.Router();

router.use(authenticate(), userLimiter);

router.get(
  '/',
  validate(schemas.listQuery, 'query'),
  controller.getAll,
);

router.get(
  '/:id',
  validate(idParam, 'params'),
  controller.getOne,
);

router.post(
  '/',
  writeLimiter,
  validate(schemas.createPreset),
  controller.create,
);

router.put(
  '/:id',
  writeLimiter,
  validate(idParam, 'params'),
  validate(schemas.replacePreset),
  controller.replace,
);

router.patch(
  '/:id',
  writeLimiter,
  validate(idParam, 'params'),
  validate(schemas.patchPreset),
  controller.patch,
);

router.delete(
  '/:id',
  writeLimiter,
  validate(idParam, 'params'),
  controller.remove,
);

module.exports = router;
