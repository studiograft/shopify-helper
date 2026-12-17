# Shopify Helper

A Chrome extension with shortcuts from a Shopify storefront page to the admin, theme editor and dev server.

## Install

1. Download or clone this repo.
2. Go to `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose this folder.
4. Pin Shopify Helper to the toolbar.

To update, pull the latest code and click ↻ on the extension's card.

## Features

The icon's cog turns green when the page can be opened in the admin. Click the icon for a menu showing the current theme and whether it's live, plus the options that apply to the page. Press an option's number to choose it:

- **Open in Shopify:** the product, collection, page, article, blog or metaobject in the admin. Anywhere else, this is **Open store admin**.
- **Open selected variant in Shopify:** when the URL has `?variant=`.
- **Open in theme editor:** this page, in the theme you're viewing.
- **Open on dev server / live site:** the same page on the other one.
- **View product JSON:** the product's `.js` data.
- **Copy ID / Copy GID:** the number, or the `gid://shopify/…` version for GraphQL.
- **Copy preview link:** this page in the theme you're viewing, to share. Hidden on the live theme.
- **Empty cart:** clears your own cart and reloads the page.

Headless storefronts aren't supported.

## Settings

- **Dev server address:** `http://127.0.0.1:9292` by default. Change `DEV_SERVER` in `popup.js`.
- **Metaobject links that open the wrong place:** the type differs from the name in the storefront URL. Add the pair to `METAOBJECT_TYPES` in `resource.js`.

## Permissions

Chrome asks for access to all sites so the cog can update as pages load. The extension only reads the page's address and its Shopify shop, theme, page type and ID. It sends nothing anywhere.
