const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true,
  },
  authProvider: {
    type: DataTypes.ENUM('email', 'google'),
    allowNull: false,
    defaultValue: 'email',
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Invalid email format.',
      },
    },
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  googleId: {
    type: DataTypes.STRING(255),
    allowNull: true,
    unique: true,
  },
  avatar: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  credits: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 20,
  },
}, {
  timestamps: true,
  tableName: 'users',
  validate: {
    checkRequiredFields() {
      if (this.authProvider === 'email') {
        if (!this.email) {
          throw new Error('Email is required for email auth.');
        }
        if (!this.password) {
          throw new Error('Password is required for email auth.');
        }
      }
      if (this.authProvider === 'google') {
        if (!this.googleId) {
          throw new Error('Google ID is required for Google auth.');
        }
        if (!this.email) {
          throw new Error('Email is required for Google accounts.');
        }
      }
    },
  },
});

module.exports = User;
