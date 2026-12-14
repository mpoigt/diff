'use strict';

/** Joi schemas for the projects API. */

const { Joi, pagination, idParam } = require('./common');
const { MAX_PROJECT_NAME, MAX_PROJECT_DESCRIPTION } = require('../models/project.model');

const name = Joi.string().trim().min(1).max(MAX_PROJECT_NAME).messages({
  'string.empty': 'Project name cannot be empty',
  'string.max': `Project name cannot exceed ${MAX_PROJECT_NAME} characters`,
});

const description = Joi.string().trim().max(MAX_PROJECT_DESCRIPTION).allow('').messages({
  'string.max': `Project description cannot exceed ${MAX_PROJECT_DESCRIPTION} characters`,
});

const createProject = Joi.object({
  name: name.required(),
  description,
});

const updateProject = Joi.object({
  name,
  description,
}).min(1).messages({
  'object.min': 'Provide at least one project field to update',
});

const listProjectsQuery = Joi.object({
  search: Joi.string().trim().max(MAX_PROJECT_NAME).allow(''),
  ...pagination,
});

const listProjectDiffsQuery = Joi.object({
  search: Joi.string().trim().max(120).allow(''),
  sort: Joi.string()
    .valid('createdAt', '-createdAt', 'title', '-title')
    .default('-createdAt'),
  ...pagination,
});

module.exports = {
  idParam,
  createProject,
  updateProject,
  listProjectsQuery,
  listProjectDiffsQuery,
};
