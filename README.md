# MELBREW — Finest Coffee

Visit the live MELBREW website:

**[Open MELBREW — Finest Coffee](https://gaytridevisaroop2023-hue.github.io/melbrew-finest-coffee/)**

MELBREW is a responsive, static coffee shop website built with HTML, CSS, and vanilla JavaScript.

## Customize

- Edit drink prices and descriptions in the `PRODUCTS` object in `script.js`. Menu prices are sample PKR values rendered from this object.
- Set `MELBREW_CONFIG.deliveryFeePKR` to the confirmed non-negative whole-number fee. It is `null` until MELBREW sets its delivery charge, so checkout asks the shop to confirm the fee before accepting a final total.
- For direct WhatsApp ordering, set `MELBREW_CONFIG.whatsappPhone` to the country code and number using digits only (for example, `92` followed by the number without its leading `0`). Without a configured shop number, customers can open a prefilled WhatsApp draft and choose the MELBREW contact themselves.
- The checkout currently prepares a COD order message and a browser-generated order ID. A static GitHub Pages site cannot securely save or transmit an order to MELBREW, confirm receipt, or guarantee a unique ID across devices; use a backend/order service for those features.
- Card selection is intentionally unavailable until a secure payment gateway and server-side verification flow are configured. This site never requests or stores card numbers or CVV.
- Set `MELBREW_CONFIG.instagramUrl` to the real HTTPS Instagram profile URL to activate the profile links and remove the placeholder.
- Update the best-seller picks from real sales data. The Special Offers section stays empty until a genuine promotion is announced; add actual customer feedback before publishing reviews.

## Publish with GitHub Pages

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select the `main` branch and `/ (root)` folder, then save. GitHub Pages publishes the root `index.html`; later commits pushed to `main` update the site automatically.
