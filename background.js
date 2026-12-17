import { adminUrl, readTab } from './resource.js';

// Checks on 'loading' for speed, then again on 'complete' in case the first hit the outgoing page
chrome.tabs.onUpdated.addListener(async (tabId, { status }) => {
	if (!status) return;
	const page = await readTab(tabId);
	const suffix = page && adminUrl(page) ? '-active' : '';
	chrome.action
		.setIcon({ tabId, path: { 16: `icons/16${suffix}.png`, 32: `icons/32${suffix}.png` } })
		.catch(() => {}); // tab closed meanwhile
});
