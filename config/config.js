// Configuration: API keys, DB credentials, scheduling
require('dotenv').config();

module.exports = {
	STRIPE_SECRET: process.env.STRIPE_SECRET,
	STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
	DB1_URI: process.env.DB1_URI || 'postgres://user:pass@localhost:5432/db1',
	DB2_URI: process.env.DB2_URI || 'postgres://user:pass@localhost:5432/db2',
	GITHUB_TOKEN: process.env.GITHUB_TOKEN,
	GITHUB_REPO: process.env.GITHUB_REPO,
	DRIVE_CREDENTIALS: process.env.DRIVE_CREDENTIALS,
	EXPORT_SCHEDULE: process.env.EXPORT_SCHEDULE || '0 0 * * 0', // weekly by default
};
