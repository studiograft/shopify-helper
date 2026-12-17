// Admin path is the plural of each: /admin/products/123
const TYPES = ['product', 'collection', 'page', 'article', 'blog'];

// The admin needs a metaobject's type, but the page only has its URL handle.
// List the ones that differ, as shop/handle
const METAOBJECT_TYPES = {
	'ottolenghi-group.myshopify.com/restaurants': 'locations',
};

// Runs in the page, so it can't reference anything outside itself
function readPage() {
	const page = window.ShopifyAnalytics?.meta?.page;
	return {
		shop: window.Shopify?.shop,
		type: page?.resourceType,
		id: page?.resourceId,
		theme: window.Shopify?.theme,
		origin: location.origin,
		path: location.pathname,
		search: location.search,
	};
}

function adminPath({ shop, type, id, path }) {
	if (type === 'metaobject') {
		const handle = path.match(/\/pages\/([\w-]+)\/[^/]+/)?.[1];
		if (!handle) return null;
		return `content/metaobjects/entries/${METAOBJECT_TYPES[`${shop}/${handle}`] ?? handle}/${id}`;
	}
	return TYPES.includes(type) ? `${type}s/${id}` : null;
}

// Admin link for the page's resource, or null
export function adminUrl(page) {
	const path = /^\d+$/.test(page.id) && adminPath(page);
	// Shopify redirects this to admin.shopify.com/store/...
	return path ? `https://${page.shop}/admin/${path}` : null;
}

// The tab's Shopify data, or null if it isn't a storefront.
// Everything but the shop is unvalidated: check it before building a URL from it
export async function readTab(tabId) {
	try {
		const [{ result }] = await chrome.scripting.executeScript({
			target: { tabId },
			world: 'MAIN', // the Shopify globals aren't visible from the isolated world
			func: readPage,
		});
		// Stops a hostile site picking the destination of the admin links
		return /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(result?.shop) ? result : null;
	} catch {
		// Pages Chrome won't inject into, e.g. chrome:// and the Web Store
		return null;
	}
}
