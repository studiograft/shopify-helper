# Shopify Helper

A Chrome extension that opens the storefront page you're on in the Shopify admin.

## Install

1. Download or clone this repo.
2. Go to `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose this folder.
4. Pin Shopify Helper to the toolbar.

To update, pull the latest code and click ↻ on the extension's card.

## Features

- **Open in Shopify:** click the icon to open the current product, collection, page, article, blog or metaobject in the admin.
- **Green cog:** the icon's cog turns green when the page can be opened in the admin.

Chrome asks for access to all sites so the cog can update as pages load. The extension only reads the shop, the page type, ID and path, and sends nothing anywhere.

## Metaobjects

If a metaobject link opens the wrong place, its type differs from the name in the storefront URL. Add the pair to `METAOBJECT_TYPES` in `resource.js`.

Headless storefronts aren't supported.
