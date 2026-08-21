const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Vehicle = sequelize.define('Vehicle', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  vin: {
    type: DataTypes.STRING(17),
    allowNull: false,
    unique: true,
    validate: {
      len: [17, 17],
    },
  },
  make: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  model: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  trim: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  bodyClass: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  engine: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  driveType: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  fuelType: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  transmission: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  plantCountry: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  rawDecodedData: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'البيانات الكاملة الخام المسترجعة من الـ API الخارجي',
  },
}, {
  timestamps: true,
  tableName: 'vehicles',
  indexes: [
    {
      unique: true,
      fields: ['vin'],
    },
  ],
});

module.exports = Vehicle;