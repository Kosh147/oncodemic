# Oncodemic

A browser strategy game about cancer research from 1950 onward, a reverse Plague Inc. No build step and no dependencies.

- **Play:** open `index.html`, or run `python3 -m http.server` and visit the page. The game autosaves in the browser, and in the cloud if you set up Firebase.
- **Balance check:** `node tools/simulate.js 3` prints modelled historical survival, then plays the game with bots.
- **Map:** `node tools/build-map.js <countries-110m.json from the npm package world-atlas>` rebuilds `js/map-data.js`.

| File | Contents |
| --- | --- |
| `js/data-world.js` | Regions, cities, real centres, 18 cancers |
| `js/data-tech.js` | Research tree with real dates, INN drug names and approval years |
| `js/data-people.js` | Historical scientists (until 2025), name parts for fictional ones |
| `js/data-events.js` | Dated events, grant funders, map bonuses |
| `js/engine.js` | Simulation without DOM, one step is one month |
| `js/map.js`, `js/ui.js` | Canvas map and interface |
| `js/data-more.js` | Cancer facts, how each treatment works, city notes, decades, extra events |
| `js/data-future.js` | Technologies after today, each with a real example, its stage and a source link |
| `js/data-scifi.js` | Late-game crises borrowed from science fiction, drawn at random |
| `js/audio.js`, `js/data-music.js`, `audio/` | Music player, sound effects, track list with licences |
| `js/cloud.js`, `js/firebase-config.js`, `firestore.rules` | Optional cloud saves |
| `js/data-patients.js` | Positions of the patient dots, built by `tools/build-patients.py` |
| `js/data-history.js` | Historical facts with place, picture and Wikipedia source; `python3 tools/check-facts.py [id]` prints the matching sentences of each article |
| `js/data-papers.js` | 44 landmark papers with DOI, built by `tools/build-papers.py` from Crossref records |
| `js/data-local.js` | Yearly GDP, medicines agency and review time for the 44 countries with a city, built by `tools/build-local.py` |
| `js/art.js` | Drawn pictures: body map, treatment diagrams, fictional portraits, and pencil sketches of 15 scientists without a free photo (not exact likenesses) |
| `js/icons.js` | Tabler Icons (MIT), built by `tools/build-icons.js` |
| `img/`, `js/data-images.js` | Pictures with author, licence and source link |

## Put it on GitHub Pages
1. Create a repository on GitHub and push this folder to it, with `index.html` at the top level.
2. In the repository open Settings → Pages. Choose "Deploy from a branch", branch `main`, folder `/ (root)`.
3. After a minute the game is at `https://<user>.github.io/<repository>/`. All paths are relative, so no other change is needed.

## Cloud saves with Firebase
1. In the [Firebase console](https://console.firebase.google.com) create a project and add a web app to it.
2. Authentication → Sign-in method: enable Google.
3. Authentication → Settings → Authorised domains: add `<user>.github.io`.
4. Firestore Database: create a database in production mode. In the Rules tab paste `firestore.rules` and publish.
5. Copy the web app configuration into `js/firebase-config.js`. It is not a secret; the rules let each player reach only their own save.

The menu then shows "Sign in to save online". Without a configuration the game saves in the browser only.

## Music
`python3 tools/fetch-music.py` downloads the tracks from Wikimedia Commons, shortens them to 150 seconds and evens the volume (needs ffmpeg). Run it again if the server asked to wait. All tracks are by Kevin MacLeod under CC BY; the credit in the game must stay. They are modern recordings in the style of each era.

## Money
Projects, trials, staff and loans cost money every month. Below zero, work slows to 60%, then 30%, then stops; a scientist leaves every three months and the centre closes after twelve. Loan rates and market crashes only follow the broad pattern of history.

## Pictures
`tools/image-sources.txt` maps every game entry to a Wikipedia article or a Commons file.
`python3 tools/fetch-images.py` downloads what is missing, accepts only free licences from Wikimedia Commons, and records the credits shown in the game. Naming a key downloads it again.
Then `python3 tools/build-earth.py` rebuilds the satellite map. Some scientists have no free portrait and show initials.
CC BY-SA pictures must keep their credit, and changed versions must keep the same licence.

## Patients on the map
One dot stands for 5,000 cancer patients a year. Red dies within five years, white survives, teal survives in the player's care. Patients who are never diagnosed are hidden; the legend button "Never diagnosed" shows them in violet.
- **Cases:** new cases by country and age in 2024, all cancers except non-melanoma skin cancer, from [IARC Cancer Today](https://gco.iarc.who.int/today) (GLOBOCAN 2024). IARC allows non-commercial and educational use with citation; other use needs its written permission.
- **Ageing and growth:** today's rates by age are applied to each country's age structure in 1950, 1985, 2024 and 2060, from UN World Population Prospects 2024, CC BY 3.0 IGO.
- **Places:** inside a country, dots follow the HYDE 3.2 population grid (1950, 1985, 2020) from [ISIMIP](https://www.isimip.org), CC BY 4.0. It also tells towns from villages.
- **Income:** GDP per person from the Maddison Project Database 2023, CC BY 4.0. Growth to 2060 is assumed.
- **Diagnosis:** a country's share of patients found depends on income and on the technologies it has adopted (`G.dxTech`). Poorer countries adopt later, and villages are behind towns. Research, the player's reach and early-diagnosis programmes raise it.
- **Check:** for 2020 the model finds 90% / 72% / 52% / 45% of patients in high, upper-middle, lower-middle and low-income countries. Studies of childhood cancer (Lancet Oncology Commission 2020) give 94% / 71% / 49% / 45%; they stand in for all cancers here.
- **Estimates of this game, not data:** the effect of each technology, the gap between towns and villages, diagnosis before 2020, and everything after 2024. Kosovo, Taiwan, Hong Kong and Somaliland use the average rate of their region.
- **Colours:** which dots are red is random; their share follows the modelled survival of the region.

`tools/build-patients.py` lists the source files and rebuilds the data.

## Working with other centres
The goal is patients: how many survive, how many are found, and a therapy for every tumour. Other centres are partners, and a cure found elsewhere still counts.
- **Agreements** run for a term and renew unless stopped: data sharing (5 years), scientist exchange (3), care network (8), joint research (6). Terms, costs and effects are game estimates.
- **Papers** appear on the map in the month they were published. Titles, authors, journals and dates come from Crossref; the one-line findings were written for the game from general knowledge.
- **Lives saved** compares the player's world with the historical run. After a cure, lives saved until 2080 are projected with a ten-year spread, so an earlier cure always scores more.

## Location, authorities and the local economy
- **Rich or poor for its time:** a country's GDP per person in that year sets local prices, the strength of fundamental research, and how many patients join a trial. Seoul is cheap in 1950 and expensive in 2024.
- **Strategy:** fundamental fields (biology, targeted drugs, immunotherapy, technology) run faster in rich countries. Trials in poorer countries cost less, recruit faster and bring more records. Satellites let one centre do both.
- **Good and bad years:** until 2022 local income follows real GDP (Maddison Project Database 2023, CC BY 4.0) against the five years before and what is normal for that country. Later years are invented. Ukraine and Kazakhstan have separate data only since the 1970s; earlier years repeat the first value.
- **Authorities:** support of the government changes public money and review time. Trials wait for a review before they start.
- **Estimates of this game:** price levels, research strength, recruitment and review months. Published cost comparisons for India and China range from about 25% to 60% below the United States, mostly from industry sources. Agency names are current ones; before they existed the game says Ministry of Health. Scenes with authorities are typical, not real cases.

## How history is modelled
Every milestone has a historical year. The world reaches it near that date unless the player is first, and an early discovery pulls later ones forward.
Each treatment has a relative efficacy per cancer. The engine rescales these so that a run without the player ends near real 5-year survival for 2025.
"Lives saved" is the difference between the player's world and that historical run.

## What is approximate
Survival, access and funding are rounded estimates. The data were written from general knowledge, not checked entry by entry against sources: verify before using the game for teaching.
Many secondary indication years are approximate. In the game each milestone is assigned to one of the playable centres; the true origin is in the milestone text.
Everything after 2026 is projection or fiction.
