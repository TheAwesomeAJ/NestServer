// Database connection and models for DB1 and DB2
const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/config');

// DB1: Live/Active Database
const db1 = new Sequelize(config.DB1_URI, { logging: false });
// DB2: Export/Staging Database
const db2 = new Sequelize(config.DB2_URI, { logging: false });

// Transactions table
const Transaction = db1.define('Transaction', {
	id: { type: DataTypes.STRING, primaryKey: true },
	created: { type: DataTypes.DATE, allowNull: false },
	amount: { type: DataTypes.INTEGER, allowNull: false },
	currency: { type: DataTypes.STRING, allowNull: false },
	fee: { type: DataTypes.INTEGER },
	status: { type: DataTypes.STRING },
	customer_id: { type: DataTypes.STRING },
	metadata: { type: DataTypes.JSON },
});

// Export log table
const ExportLog = db2.define('ExportLog', {
	batch_id: { type: DataTypes.STRING, primaryKey: true },
	export_time: { type: DataTypes.DATE, allowNull: false },
	file_name: { type: DataTypes.STRING, allowNull: false },
	hash: { type: DataTypes.STRING },
	verified: { type: DataTypes.BOOLEAN, defaultValue: false },
	error: { type: DataTypes.STRING },
});

module.exports = {
	db1,
	db2,
	Transaction,
	ExportLog,
};
