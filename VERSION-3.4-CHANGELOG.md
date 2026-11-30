# Version 3.4 — Landing page, dashboard and Peace Action form

## Landing page
- Replaced the “Our focus” navigation link with “News & updates” pointing to the news section below.
- Moved the UK International Development, SPRiNG and Tetra Tech logos from the footer to beneath the state filter in the news sidebar.
- Changed the top-right authenticated button label to **DASHBOARD**.

## Peace Actions
- Added state-dependent local government / area council dropdowns for all 121 North-Central LGAs and FCT area councils.
- Selecting an LGA looks up its coordinates and populates the Latitude and Longitude fields.
- Geocoding results are cached in the MongoDB Settings collection to limit repeat requests.
- Changed Category to a select control populated from the `categories` collection (`peaceActionCategories`).

## Dashboard
- Removed Add Material and Add News from the Dashboard welcome header.
- Placed both buttons beneath Dashboard tools, replacing the previous quick-link options.
- Matched community activity title and description typography to the Knowledge Repository and Peace Actions card styles.

## Update notes
- Run `npm run init-db --prefix server` once to seed the peace action category collection in an existing database. The initializer is non-destructive and does not reset existing content.
- Restart the Node.js server after updating.
- LGA coordinate lookup requires server-side internet access to OpenStreetMap Nominatim. Results are cached after the first successful lookup.
