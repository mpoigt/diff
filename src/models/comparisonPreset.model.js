'use strict';

const { DataTypes, Model } = require('sequelize');

class ComparisonPreset extends Model {
  toApiJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      options: this.options,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

function initComparisonPreset(sequelize) {
  ComparisonPreset.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(80),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Preset name must not be empty' },
        len: { args: [1, 80], msg: 'Preset name must be between 1 and 80 characters' },
      },
    },
    description: {
      type: DataTypes.STRING(1000),
      allowNull: true,
      defaultValue: null,
      validate: {
        len: { args: [0, 1000], msg: 'Preset description must not exceed 1000 characters' },
      },
    },
    options: {
      type: DataTypes.JSONB,
      allowNull: false,
      validate: {
        isValidPresetOptions(value) {
          if (!value || typeof value !== 'object' || Array.isArray(value)) {
            throw new Error('Preset options must be a JSON object');
          }
        },
      },
    },
  }, {
    sequelize,
    modelName: 'ComparisonPreset',
    tableName: 'comparison_presets',
    timestamps: true,
    indexes: [
      { fields: ['ownerId'] },
      { fields: ['ownerId', 'createdAt'] },
    ],
  });

  return ComparisonPreset;
}

module.exports = { ComparisonPreset, initComparisonPreset };
