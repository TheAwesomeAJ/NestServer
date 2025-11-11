// Handles data export to GitHub and Google Drive
const { Transaction, ExportLog, db2 } = require('./db');
const config = require('../config/config');
const { sanitizeTransactions, hashData, getFileName } = require('./utils');
const { Octokit } = require('octokit');
const { google } = require('googleapis');

async function exportTransactions(period = 'monthly') {
	// 1. Copy DB1 transactions to DB2 for current period
	// (Assume period filter logic is implemented elsewhere)
	const transactions = await Transaction.findAll();
	await db2.transaction(async (t) => {
		for (const tx of transactions) {
			await ExportLog.upsert({
				batch_id: tx.id,
				export_time: new Date(),
				file_name: getFileName(period, true),
				hash: hashData(JSON.stringify(tx)),
				verified: false,
			}, { transaction: t });
		}
	});

	// 2. Sanitize for GitHub
	const sanitized = sanitizeTransactions(transactions);
	const sanitizedFile = getFileName(period, false);
	// Export to GitHub
	const octokit = new Octokit({ auth: config.GITHUB_TOKEN });
	await octokit.request('PUT /repos/{owner}/{repo}/contents/{path}', {
		owner: config.GITHUB_REPO.split('/')[0],
		repo: config.GITHUB_REPO.split('/')[1],
		path: `exports/${sanitizedFile}`,
		message: `Export sanitized transactions for ${period}`,
		content: Buffer.from(JSON.stringify(sanitized, null, 2)).toString('base64'),
	});

	// 3. Raw backup to Google Drive
	const drive = google.drive({ version: 'v3', auth: config.DRIVE_CREDENTIALS });
	const rawFile = getFileName(period, true);
	await drive.files.create({
		requestBody: {
			name: rawFile,
			parents: [config.DRIVE_FOLDER_ID],
			mimeType: 'application/json',
		},
		media: {
			mimeType: 'application/json',
			body: Buffer.from(JSON.stringify(transactions, null, 2)),
		},
	});
}

module.exports = { exportTransactions };
