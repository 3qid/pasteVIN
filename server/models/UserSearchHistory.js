const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const UserSearchHistory = sequelize.define('UserSearchHistory', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  vehicleId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'vehicles',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  vinSearched: {
    type: DataTypes.STRING(17),
    allowNull: false,
  },
  userNote: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'ملاحظة شخصية خاصة بالمستخدم على التقرير',
  },
  isFavorite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  searchDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: true,
  tableName: 'user_search_history',
  indexes: [
    {
      fields: ['userId'],
    },
    {
      fields: ['vehicleId'],
    },
  ],
});

module.exports = UserSearchHistory;