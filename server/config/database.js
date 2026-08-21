const { Sequelize } = require('sequelize');

let sequelize;

if (process.env.DATABASE_URL) {
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  });
} else {
  sequelize = new Sequelize(
    process.env.DB_NAME || 'pastevin',
    process.env.db_user,
    process.env.db_password,
    {
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      dialect: 'mysql',
      logging: false,
    }
  );
}

async function testDbConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ [Database Status]: Connection to MySQL has been established successfully.');
  } catch (error) {
    console.error('❌ [Database Status]: Unable to connect to MySQL database:');
    console.error(error.message);
  }
}

module.exports = { sequelize, testDbConnection };
