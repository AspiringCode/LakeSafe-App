# Asset and content sources

Retrieved 2026-10-17 from the official LakeSafe Initiative website through a normal browser session. The site's bot check was completed by the project owner, not by automation. Images were downscaled for the app; aspect ratios are unchanged.

## Program & community images (`assets/programs/`)

Replaced earlier website illustrations with real photographs (2026-12-06): four real LakeSafe Initiative event/program photographs from the official LakeSafe WordPress media library (`https://lakesafeinitiative.org/`) and one public-domain U.S. Army Corps of Engineers bilingual lake safety signage photograph via DVIDS. Images were resized to max width 1024 px and saved as RGB JPEGs.

| File | Program / Screen | Source | Saved as |
|---|---|---|---|
| signs.jpg | 01 / Know the risks: Clear, multilingual signage | [Noe Gonzalez, U.S. Army Corps of Engineers, Nashville District](https://www.dvidshub.net/image/9638275/nashville-district-announces-bilingual-safety-displays-j-percy-priest-lake) | 1000×570 |
| jackets.jpg | 02 / Wear protection: Life-jacket access | `https://lakesafeinitiative.org/wp-content/uploads/2026/09/3LifeJacket-scaled.jpg` (Lake Sammamish loaner station) | 1024×768 |
| rescue.jpg | 03 / Be ready: Rescue readiness | `https://lakesafeinitiative.org/wp-content/uploads/2026/10/YMCAEvent_1-scaled.jpg` (Sammamish Disaster Preparedness / Open Water Readiness) | 1024×658 |
| education.jpg | 04 / Learn together: Community & youth education | `https://lakesafeinitiative.org/wp-content/uploads/2026/10/YMCAEvent_2-scaled.jpeg` (LakeSafe youth outreach booth) | 1024×630 |
| community.jpg | Home screen ("In the community") | `https://lakesafeinitiative.org/wp-content/uploads/2026/05/ConfluenceEvent2026HeroImage-scaled.jpg` (LakeSafe Confluence 2026 at Lake Sammamish State Park) | 1024×401 |

## Partner logos (`assets/partners/`)

All 22 logos come from the Partner Wall at https://lakesafeinitiative.org/partners/. Each partner's name, website and logo are in `PARTNERS` in `src/content.js`. Logos wider than 480 px were downscaled. WebP/JPEG originals were saved as PNG.

## Contact and social

- **Email:** lakesafeinitiative@gmail.com, as linked on https://lakesafeinitiative.org/get-involved/. The earlier hard-coded `info@lakesafeinitiative.org` does not appear anywhere on the site, so it was removed.
- **Social:** the Instagram, Facebook, LinkedIn and YouTube links appear on /get-involved/ and /partners/.
- **Not listed:** the site shows no phone number or mailing address for LakeSafe. The phone numbers on /resources/ belong to other organizations.
- **Contact page:** /contact/ and /contact-us/ return 404, so the Get Involved page is used.

## Recognition

The proclamations and awards in `RECOGNITION` come from https://lakesafeinitiative.org/partners/.

## Not included

- No stock or generated imagery is used.
- Note that `lakesafeinitiative.org` serves a bot check (HTTP 202) to non-browser clients. Remote images would likely fail to load inside the app, which is why every image is bundled locally.

## Safety lesson photos (`assets/lessons/`)

These are unaltered 1,000-pixel-wide versions from the public image pages. Each lesson includes a photographer credit and a link to the original source.

| File | Subject | Credit and source |
| --- | --- | --- |
| watch.jpg | Lifeguard watching swimmers | [Courtney Pollock, U.S. Navy](https://www.dvidshub.net/image/7353989/summer-fun-housing-pool) |
| wear.jpg | Adult checking a child's life jacket | [Petty Officer 1st Class Ayla Hudson, U.S. Coast Guard](https://www.dvidshub.net/image/6206241/childs-life-jacket-proper-size-and-fit) |
| know.jpg | Designated swimming area at Oologah Lake | [Jason Person, U.S. Army Corps of Engineers](https://www.dvidshub.net/image/7292175/water-and-boating-safety-tips-independence-day-corps-lakes) |
| ready.jpg | Students practicing with a floating rope | [Airman Shanel Toussaint, U.S. Air Force](https://www.dvidshub.net/image/8219802/us-coast-guard-hosts-learn-dc-students) |

DVIDS marks these photographs public domain. See its [usage notice](https://www.dvidshub.net/about/copyright). The appearance of U.S. Department of War (DoW) visual information does not imply or constitute DoW endorsement.
