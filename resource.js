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
		path: location.pathname,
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

// Values come from the page: validate so a hostile site can't pick the destination
function adminUrl(page) {
	if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(page.shop) || !/^\d+$/.test(page.id)) return null;
	const path = adminPath(page);
	// Shopify redirects this to admin.shopify.com/store/...
	return path && `https://${page.shop}/admin/${path}`;
}

// { type, url } for the tab's Shopify resource, or null
export async function findResource(tabId) {
	try {
		const [{ result }] = await chrome.scripting.executeScript({
			target: { tabId },
			world: 'MAIN', // the Shopify globals aren't visible from the isolated world
			func: readPage,
		});
		const url = adminUrl(result ?? {});
		return url && { type: result.type, url };
	} catch {
		// Pages Chrome won't inject into, e.g. chrome:// and the Web Store
		return null;
	}
}
