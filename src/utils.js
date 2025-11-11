// Utility functions: hashing, sanitization, file naming
const crypto = require('crypto');

function sanitizeTransactions(transactions) {
	return transactions.map(tx => ({
		id: tx.id,
		created: tx.created,
		amount: tx.amount,
		currency: tx.currency,
		fee: tx.fee,
		status: tx.status,
		customer_id: anonymizeCustomerId(tx.customer_id),
		metadata: {}, // Remove PII from metadata
	}));
}

function anonymizeCustomerId(customerId) {
	if (!customerId) return null;
	return crypto.createHash('sha256').update(customerId).digest('hex');
}

function hashData(data) {
	return crypto.createHash('sha256').update(data).digest('hex');
}

function getFileName(period, raw = false) {
	const now = new Date();
	const yyyy = now.getFullYear();
	const mm = String(now.getMonth() + 1).padStart(2, '0');
	return raw ? `${yyyy}-${mm}-raw.json` : `${yyyy}-${mm}.json`;
}

module.exports = { sanitizeTransactions, anonymizeCustomerId, hashData, getFileName };
