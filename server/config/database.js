const { Sequelize } = require('sequelize');
require('dotenv').config({ quiet: true });

const rawHost = (process.env.DB_HOST || '127.0.0.1').trim();
const dbHost = rawHost === 'localhost' ? '127.0.0.1' : rawHost;

const sequelize = new Sequelize(
  process.env.DB_NAME || 'rudran_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: dbHost,
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false, // Set to true if you want to see SQL queries in console
    dialectOptions: {
      connectTimeout: 10000,
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

module.exports = sequelize;
