'use strict';

const { ComparisonPreset } = require('../models/comparisonPreset.model');
const ApiError = require('../middleware/ApiError');

async function getAll(req, res, next) {
  try {
    const { limit, offset } = req.query;
    const { rows, count } = await ComparisonPreset.findAndCountAll({
      where: { ownerId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      total: count,
      count: rows.length,
      limit,
      offset,
      items: rows.map((preset) => preset.toApiJSON()),
    });
  } catch (error) {
    return next(error);
  }
}

async function getOne(req, res, next) {
  try {
    const preset = await ComparisonPreset.findOne({
      where: { id: req.params.id, ownerId: req.user.id },
    });
    if (!preset) return next(ApiError.notFound('Comparison preset not found'));

    return res.status(200).json({ preset: preset.toApiJSON() });
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    const preset = await ComparisonPreset.create({
      ...req.body,
      ownerId: req.user.id,
    });

    return res.status(201).json({ preset: preset.toApiJSON() });
  } catch (error) {
    return next(error);
  }
}

async function replace(req, res, next) {
  try {
    const preset = await ComparisonPreset.findOne({
      where: { id: req.params.id, ownerId: req.user.id },
    });
    if (!preset) return next(ApiError.notFound('Comparison preset not found'));

    await preset.update({
      name: req.body.name,
      description: req.body.description,
      options: req.body.options,
    });

    return res.status(200).json({ preset: preset.toApiJSON() });
  } catch (error) {
    return next(error);
  }
}

async function patch(req, res, next) {
  try {
    const preset = await ComparisonPreset.findOne({
      where: { id: req.params.id, ownerId: req.user.id },
    });
    if (!preset) return next(ApiError.notFound('Comparison preset not found'));

    const changes = { ...req.body };
    if (changes.options) {
      changes.options = { ...preset.options, ...changes.options };
    }
    await preset.update(changes);

    return res.status(200).json({ preset: preset.toApiJSON() });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const preset = await ComparisonPreset.findOne({
      where: { id: req.params.id, ownerId: req.user.id },
    });
    if (!preset) return next(ApiError.notFound('Comparison preset not found'));

    await preset.destroy();
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

module.exports = { getAll, getOne, create, replace, patch, remove };
