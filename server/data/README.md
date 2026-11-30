# Nigerian administrative geography dataset

`init-cewers.js` attempts to download and cache the complete 37-state / 774-LGA dataset on first run at `server/data/nigeria_all_lgas.json`.

The source is the **Open Admin Data Nigeria Administrative Divisions** dataset, which reports 37 states, 774 LGAs and 8,799 wards and is licensed CC-BY-4.0. Source repository:

https://github.com/open-admin-data/nigeria-administrative-divisions

Direct LGA data file:

https://raw.githubusercontent.com/open-admin-data/nigeria-administrative-divisions/master/data/all-lga.json

If the server environment has no outbound internet access, download `all-lga.json` and save it as `server/data/nigeria_all_lgas.json`, then run `npm run init-cewers --prefix server` again. The script validates 37 state groups and 774 LGAs and uses idempotent upserts. If no full dataset is available, it seeds all 37 state names and the North-Central LGAs only, and prints a warning.

Attribution: Open Admin Data, “Nigeria Administrative Divisions”, last updated 2026-06-01, CC-BY-4.0. Verify administrative naming with the relevant Nigerian authority before operational use.
