import { adminUrl, readTab } from './resource.js';

// Shopify CLI's default; change it if your projects use another port
const DEV_SERVER = 'http://127.0.0.1:9292';

const ROLES = { main: 'Live', unpublished: 'Unpublished', development: 'Development' };

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const page = await readTab(tab.id);

let toastTimer;
function toast(message) {
	const output = document.getElementById('toast');
	output.textContent = message;
	clearTimeout(toastTimer);
	toastTimer = setTimeout(() => (output.textContent = ''), 2000);
}

function addButton(label, onClick) {
	const number = document.querySelectorAll('button').length + 1;
	const key = document.createElement('kbd');
	key.textContent = number;
	key.ariaHidden = 'true'; // announced through aria-keyshortcuts instead
	const text = document.createElement('span');
	text.textContent = label;

	const button = document.createElement('button');
	button.type = 'button';
	button.setAttribute('aria-keyshortcuts', number);
	button.append(key, text);
	button.addEventListener('click', onClick);
	document.body.append(button);
}

function addLink(label, url) {
	addButton(label, async () => {
		await chrome.tabs.create({ url, index: tab.index + 1, openerTabId: tab.id });
		window.close();
	});
}

function addCopy(label, value) {
	addButton(label, async () => {
		await navigator.clipboard.writeText(value);
		toast(label.replace('Copy', 'Copied'));
	});
}

// Runs in the page, for its cart cookie
async function clearCart() {
	return (await fetch('/cart/clear.js', { method: 'POST' })).ok;
}

async function emptyCart() {
	const [{ result: ok }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: clearCart }).catch(() => [{}]);
	if (!ok) {
		toast('Couldn\'t empty cart');
		return;
	}
	await chrome.tabs.reload(tab.id);
	window.close();
}

function build({ shop, type, id, theme, origin, path, search }) {
	const params = new URLSearchParams(search);
	const variant = params.get('variant');
	// Shopify's preview parameters, which don't belong in links to other places
	for (const name of ['preview_theme_id', '_ab', '_fd', '_sc']) params.delete(name);
	const pathAndQuery = path + (params.size ? `?${params}` : '');

	const admin = adminUrl(page);
	if (admin) addLink(`Open this ${type} in Shopify`, admin);
	else addLink('Open store admin', `https://${shop}/admin`);
	if (admin && type === 'product' && /^\d+$/.test(variant)) {
		addLink('Open selected variant in Shopify', `${admin}/variants/${variant}`);
	}

	const themeId = /^\d+$/.test(theme?.id) && theme.id;
	if (themeId) {
		addLink('Open in theme editor', `https://${shop}/admin/themes/${themeId}/editor?previewPath=${encodeURIComponent(pathAndQuery)}`);
	}

	if (/^http:\/\/(127\.0\.0\.1|localhost)(:|$)/.test(origin)) {
		// Shopify redirects this to the store's own domain
		addLink('Open on live site', `https://${shop}${pathAndQuery}`);
	} else {
		addLink('Open on dev server', DEV_SERVER + pathAndQuery);
	}

	// Drops any /collections/<handle> but keeps a locale prefix
	const product = path.match(/^(.*?)(?:\/collections\/[^/]+)?(\/products\/[^/]+)/);
	if (product) addLink('View product JSON', `${origin}${product[1]}${product[2]}.js`);

	if (admin) {
		addCopy('Copy ID', `${id}`);
		addCopy('Copy GID', `gid://shopify/${type[0].toUpperCase()}${type.slice(1)}/${id}`);
	}

	if (themeId && theme.role !== 'main') {
		// Same parameters as the admin's own preview links
		const query = `_ab=0&_fd=0&_sc=1&preview_theme_id=${themeId}` + (params.size ? `&${params}` : '');
		addCopy('Copy preview link', `https://${shop}${path}?${query}`);
	}

	// Number keys stop at 9, which a product variant in a preview theme already reaches
	addButton('Empty cart', emptyCart);
}

document.addEventListener('keydown', (event) => {
	if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
	if (/^[1-9]$/.test(event.key)) document.querySelectorAll('button')[event.key - 1]?.click();
});

const heading = document.getElementById('heading');
if (page) {
	heading.textContent = page.theme?.name ? `${page.theme.name} · ${ROLES[page.theme.role] ?? page.theme.role}` : page.shop;
	build(page);
	document.querySelector('button').focus();
} else {
	heading.textContent = 'Not a Shopify storefront page';
}
