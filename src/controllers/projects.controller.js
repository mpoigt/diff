'use strict';

/** Owner-scoped CRUD operations for comparison projects. */

const { Op } = require('sequelize');
const ApiError = require('../middleware/ApiError');
const { Project } = require('../models/project.model');
const { Diff } = require('../models/diff.model');

const DIFF_SORT_OPTIONS = {
  createdAt: [['createdAt', 'ASC']],
  '-createdAt': [['createdAt', 'DESC']],
  title: [['title', 'ASC']],
  '-title': [['title', 'DESC']],
};

async function findOwnedProject(id, ownerId, options = {}) {
  const project = await Project.findOne({
    where: { id, ownerId },
    ...options,
  });

  if (!project) throw ApiError.notFound('Project not found');
  return project;
}

async function list(req, res, next) {
  try {
    const { search, limit, offset } = req.query;
    const where = { ownerId: req.user.id };
    if (search) where.name = { [Op.iLike]: `%${search}%` };

    const { rows, count } = await Project.findAndCountAll({
      where,
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      total: count,
      count: rows.length,
      limit,
      offset,
      items: rows.map((project) => project.toApiJSON()),
    });
  } catch (error) {
    return next(error);
  }
}

async function getOne(req, res, next) {
  try {
    const project = await findOwnedProject(req.params.id, req.user.id);
    const diffCount = await Diff.count({
      where: { projectId: project.id, ownerId: req.user.id },
    });

    return res.status(200).json({ ...project.toApiJSON(), diffCount });
  } catch (error) {
    return next(error);
  }
}

async function listDiffs(req, res, next) {
  try {
    const { search, sort, limit, offset } = req.query;
    const project = await findOwnedProject(req.params.id, req.user.id);
    const where = { projectId: project.id, ownerId: req.user.id };
    if (search) where.title = { [Op.iLike]: `%${search}%` };

    const { rows, count } = await Diff.findAndCountAll({
      where,
      order: DIFF_SORT_OPTIONS[sort] || DIFF_SORT_OPTIONS['-createdAt'],
      limit,
      offset,
    });

    return res.status(200).json({
      project: project.toApiJSON(),
      total: count,
      count: rows.length,
      limit,
      offset,
      items: rows.map((diff) => diff.toSummaryJSON()),
    });
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    const project = await Project.create({
      ownerId: req.user.id,
      name: req.body.name,
      description: req.body.description,
    });

    res.location(`/api/projects/${project.id}`);
    return res.status(201).json(project.toApiJSON());
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const project = await findOwnedProject(req.params.id, req.user.id);
    await project.update(req.body);
    return res.status(200).json(project.toApiJSON());
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const project = await findOwnedProject(req.params.id, req.user.id);

    // Keep comparisons when their grouping project is removed.
    await Project.sequelize.transaction(async (transaction) => {
      await Diff.update(
        { projectId: null },
        { where: { projectId: project.id, ownerId: req.user.id }, transaction },
      );
      await project.destroy({ transaction });
    });

    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, getOne, listDiffs, create, update, remove };
