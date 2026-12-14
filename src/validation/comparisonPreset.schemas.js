'use strict';

const { Joi, pagination } = require('./common');

const MAX_NAME_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 1000;
const MAX_CONTEXT_LINES = 50;

const strictBoolean = Joi.boolean().strict();

const optionFields = {
  ignoreTrailingWhitespace: strictBoolean,
  ignoreCase: strictBoolean,
  ignoreWhitespace: strictBoolean,
  ignoreEmptyLines: strictBoolean,
  contextLines: Joi.number().integer().min(0).max(MAX_CONTEXT_LINES).strict(),
};

const options = Joi.object({
  ignoreTrailingWhitespace: strictBoolean.default(true),
  ignoreCase: strictBoolean.default(false),
  ignoreWhitespace: strictBoolean.default(false),
  ignoreEmptyLines: strictBoolean.default(false),
  contextLines: Joi.number().integer().min(0).max(MAX_CONTEXT_LINES).strict().default(3),
}).unknown(false);

const optionsPatch = Joi.object(optionFields).min(1).unknown(false);

const name = Joi.string().trim().min(1).max(MAX_NAME_LENGTH).required()
  .messages({
    'string.empty': 'Field "name" must not be empty',
    'string.max': `Field "name" must not exceed ${MAX_NAME_LENGTH} characters`,
    'any.required': 'Field "name" is required',
  });

const description = Joi.string().trim().max(MAX_DESCRIPTION_LENGTH).allow('', null)
  .messages({
    'string.max': `Field "description" must not exceed ${MAX_DESCRIPTION_LENGTH} characters`,
  });

const createPreset = Joi.object({
  name,
  description: description.default(null),
  options: options.required(),
}).unknown(false);

const replacePreset = Joi.object({
  name,
  description: description.default(null),
  options: options.required(),
}).unknown(false);

const patchPreset = Joi.object({
  name: name.optional(),
  description,
  options: optionsPatch,
}).min(1).unknown(false);

const listQuery = Joi.object({
  ...pagination,
}).unknown(false);

module.exports = {
  createPreset,
  replacePreset,
  patchPreset,
  listQuery,
  MAX_NAME_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_CONTEXT_LINES,
};
