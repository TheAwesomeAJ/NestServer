// Verifies export integrity before truncating DB2
const { ExportLog, db2 } = require('./db');
const fs = require('fs');
const { hashData } = require('./utils');

async function verifyExport(githubFilePath, driveFilePath) {
	// Load exported files
	const githubData = JSON.parse(fs.readFileSync(githubFilePath));
	const driveData = JSON.parse(fs.readFileSync(driveFilePath));

	// Compare event counts
	const db2Count = await ExportLog.count();
	if (db2Count !== githubData.length || db2Count !== driveData.length) {
		throw new Error('Event count mismatch between DB2 and exported files');
	}

	// Compare hashes
	const db2Hashes = (await ExportLog.findAll()).map(log => log.hash);
	const githubHashes = githubData.map(e => hashData(JSON.stringify(e)));
	const driveHashes = driveData.map(e => hashData(JSON.stringify(e)));
	if (!arraysEqual(db2Hashes, githubHashes) || !arraysEqual(db2Hashes, driveHashes)) {
		throw new Error('Hash mismatch between DB2 and exported files');
	}

	// Mark verified
	await ExportLog.update({ verified: true }, { where: {} });
	// Truncate DB2
	await db2.truncate();
}

function arraysEqual(a, b) {
	return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);
}

module.exports = { verifyExport };
