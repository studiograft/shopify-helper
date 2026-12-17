import { findResource } from './resource.js';

const button = document.getElementById('open-admin');
const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const resource = await findResource(tab.id);

if (resource) {
	button.textContent = `Open this ${resource.type} in Shopify`;
	button.disabled = false;
	button.focus();
	button.addEventListener('click', async () => {
		await chrome.tabs.create({ url: resource.url, index: tab.index + 1, openerTabId: tab.id });
		window.close();
	});
} else {
	button.textContent = 'Nothing to open in Shopify here';
}
