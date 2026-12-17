import { describe, expect, it } from 'vitest';
import { checkAgendaXml } from './archiveInputs.mjs';

/**
 * Makes a small Agendabasel export.
 * @param {string} lastUpdate - The value of ExportFileLastUpdate.
 * @returns {string}
 */
function exportXml(lastUpdate) {
	return `<?xml version="1.0" encoding="UTF-8"?>
<kdz:exportActivities xmlns:kdz="http://www.kulturdatenbank.ch">
	<ExportFileLastUpdate>${lastUpdate}</ExportFileLastUpdate>
	<Activities><Activity owner="1" dauerausstellung="0"><Title>Test</Title></Activity></Activities>
</kdz:exportActivities>`;
}

const now = new Date('2026-12-16T08:00:00Z');

describe('checkAgendaXml', () => {
	it('accepts a recent export', async () => {
		const date = await checkAgendaXml(exportXml('2026-12-15T22:00:00'), now);
		expect(date.getUTCFullYear()).toBe(2026);
	});

	it('refuses an export older than 14 days', async () => {
		await expect(checkAgendaXml(exportXml('2026-11-30T08:00:00Z'), now)).rejects.toThrow(
			'older than 2 weeks'
		);
	});

	it('refuses a file that is not an export', async () => {
		await expect(checkAgendaXml('<html>Maintenance</html>', now)).rejects.toThrow(
			'not an Agendabasel export'
		);
	});

	it('refuses an export without a valid date', async () => {
		await expect(checkAgendaXml(exportXml('not a date'), now)).rejects.toThrow(
			'no valid ExportFileLastUpdate'
		);
	});
});
