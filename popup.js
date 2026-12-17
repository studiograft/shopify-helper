import { adminUrl, readTab } from './resource.js';

// Shopify CLI's default; change it if your projects use another port
const DEV_SERVER = 'http://127.0.0.1:9292';

const ROLES = { main: 'Live', unpublished: 'Unpublished', development: 'Development' };

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const page = await readTab(tab.id);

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
	button.addEventListener('click', () => onClick(text));
	document.body.append(button);
}

function addLink(label, url) {
	addButton(label, async () => {
		await chrome.tabs.create({ url, index: tab.index + 1, openerTabId: tab.id });
		window.close();
	});
}

function addCopy(label, value) {
	addButton(label, async (text) => {
		await navigator.clipboard.writeText(value);
		text.textContent = `Copied ${value}`;
	});
}

function build({ shop, type, id, theme, origin, path, search }) {
	const params = new URLSearchParams(search);
	const variant = params.get('variant');
	params.delete('preview_theme_id'); // would carry the previewed theme over to the other site
	const pathAndQuery = path + (params.size ? `?${params}` : '');

	const admin = adminUrl(page);
	if (admin) addLink(`Open this ${type} in Shopify`, admin);
	if (admin && type === 'product' && /^\d+$/.test(variant)) {
		addLink('Open selected variant in Shopify', `${admin}/variants/${variant}`);
	}

	if (/^\d+$/.test(theme?.id)) {
		addLink('Open in theme editor', `https://${shop}/admin/themes/${theme.id}/editor?previewPath=${encodeURIComponent(pathAndQuery)}`);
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
