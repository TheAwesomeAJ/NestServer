// Automation and scheduling logic (node-cron)
const cron = require('node-cron');
const config = require('../config/config');
const { exportTransactions } = require('./exporter');
const { verifyExport } = require('./verifier');

function startScheduler() {
	cron.schedule(config.EXPORT_SCHEDULE, async () => {
		try {
			await exportTransactions('monthly');
			await verifyExport('path/to/github/export.json', 'path/to/drive/export.json');
			console.log('Export and verification completed.');
		} catch (err) {
			console.error('Export/verification failed, will retry next schedule:', err);
		}
	});
}

module.exports = { startScheduler };
