'use strict';

/** Project entity for grouping a user's file comparisons. */

const { DataTypes, Model } = require('sequelize');

const MAX_PROJECT_NAME = 100;
const MAX_PROJECT_DESCRIPTION = 500;

class Project extends Model {
  toApiJSON() {
    return {
      id: this.id,
      ownerId: this.ownerId,
      name: this.name,
      description: this.description,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

function initProject(sequelize) {
  Project.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    // The association to User is registered in models/index.js.
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(MAX_PROJECT_NAME),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Project name cannot be empty' },
        len: {
          args: [1, MAX_PROJECT_NAME],
          msg: `Project name must be between 1 and ${MAX_PROJECT_NAME} characters`,
        },
      },
    },
    description: {
      type: DataTypes.STRING(MAX_PROJECT_DESCRIPTION),
      allowNull: false,
      defaultValue: '',
      validate: {
        len: {
          args: [0, MAX_PROJECT_DESCRIPTION],
          msg: `Project description cannot exceed ${MAX_PROJECT_DESCRIPTION} characters`,
        },
      },
    },
  }, {
    sequelize,
    modelName: 'Project',
    tableName: 'projects',
    timestamps: true,
    indexes: [
      { fields: ['ownerId'] },
      { fields: ['createdAt'] },
    ],
  });

  return Project;
}

module.exports = {
  Project,
  initProject,
  MAX_PROJECT_NAME,
  MAX_PROJECT_DESCRIPTION,
};
