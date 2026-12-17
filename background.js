import { findResource } from './resource.js';

// Checks on 'loading' for speed, then again on 'complete' in case the first hit the outgoing page
chrome.tabs.onUpdated.addListener(async (tabId, { status }) => {
	if (!status) return;
	const suffix = (await findResource(tabId)) ? '-active' : '';
	chrome.action
		.setIcon({ tabId, path: { 16: `icons/16${suffix}.png`, 32: `icons/32${suffix}.png` } })
		.catch(() => {}); // tab closed meanwhile
});
