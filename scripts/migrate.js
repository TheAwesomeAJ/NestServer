// DB migration/init script
const { db1, db2, Transaction, ExportLog } = require('../src/db');

async function migrate() {
	try {
		await db1.authenticate();
		await db2.authenticate();
		await db1.sync();
		await db2.sync();
		console.log('Databases migrated successfully.');
	} catch (err) {
		console.error('Migration failed:', err);
		process.exit(1);
	}
}

migrate();
