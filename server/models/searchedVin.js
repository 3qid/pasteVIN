// models/searched_vin.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SearchedVin = sequelize.define('SearchedVin', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  vin: {
    type: DataTypes.STRING(17),
    allowNull: false,
    unique: true, // يمنع تكرار نفس رقم الهيكل في الكاش
    validate: {
      len: [17, 17],
    },
  },
  make: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  model: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  bodyClass: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  engine: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  fuelType: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  driveType: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  plantCountry: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  // حفظ الاستجابة الكاملة للـ API الخارجي بصيغة JSON
  rawDecodedData: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  // عداد لمعرفة كم مرة تم فحص هذه السيارة في المنصة
  searchCount: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
}, {
  timestamps: true,
  tableName: 'searched_vins',
  indexes: [
    {
      unique: true,
      fields: ['vin'],
    },
  ],
});

module.exports = SearchedVin;