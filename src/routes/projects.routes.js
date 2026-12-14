'use strict';

/** Routes for a user's comparison projects. */

const express = require('express');
const controller = require('../controllers/projects.controller');
const validate = require('../middleware/validate');
const schemas = require('../validation/project.schemas');
const { authenticate } = require('../middleware/authenticate');
const { userLimiter, writeLimiter } = require('../middleware/rateLimiters');
const { detectInjectionInQuery } = require('../middleware/sanitize');

const router = express.Router();

router.use(authenticate(), userLimiter);

router.get(
  '/',
  detectInjectionInQuery,
  validate(schemas.listProjectsQuery, 'query'),
  controller.list,
);

router.post(
  '/',
  writeLimiter,
  validate(schemas.createProject),
  controller.create,
);

router.get(
  '/:id/diffs',
  validate(schemas.idParam, 'params'),
  detectInjectionInQuery,
  validate(schemas.listProjectDiffsQuery, 'query'),
  controller.listDiffs,
);

router.get(
  '/:id',
  validate(schemas.idParam, 'params'),
  controller.getOne,
);

router.patch(
  '/:id',
  writeLimiter,
  validate(schemas.idParam, 'params'),
  validate(schemas.updateProject),
  controller.update,
);

router.delete(
  '/:id',
  writeLimiter,
  validate(schemas.idParam, 'params'),
  controller.remove,
);

module.exports = router;
