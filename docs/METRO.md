# Jaipur Metro to campus

Select **Plan from a metro station** in a listing or open **Jaipur Metro & campuses** on the home screen. Choose your boarding and exit stations. The guide shows the direction, stop count and intermediate stations. Once cached, this works offline. External sources and Google Maps need an internet connection.

## What the map means

The north-up diagram plots eight approximate campus references and eleven metro stations. Select a marker or use the menus to compare points. The city view uses one scale across Jaipur. The focused view fits the selected pair, so the scale changes. Close points can overlap. The menus remain available for every destination.

Ten of 59 listings have a campus reference. Three university departments share a campus point. The Biyani point represents the group campus. None of these coordinates identifies an exam gate. For the other 49 listings, choose your exit manually and check the onward route by address. No locality centroids are substituted for missing pins.

The guide ranks stations using great-circle distance (Haversine, Earth radius 6,371 km). The shortest straight line may require a longer trip by road. Station order follows the [JMRC timetable](https://transport.rajasthan.gov.in/content/dam/transport/metro/Passenger%20Information/Metro%20time%20Table/current%20time%20table.pdf). Check [Jaipur Metro](https://transport.rajasthan.gov.in/jmrc/) for service changes. No predictions of fares, service frequency, journey duration or last-mile availability are made.

## Coordinate sources

Approximate map points © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/), via Mapcarta. Reviewed 18 December 2026. The [coordinate data](../metro.js) includes per-point source IDs and the guide provides links to each selected point.

- [Mansarovar](https://mapcarta.com/N8140108469)
- [New Aatish Market](https://mapcarta.com/N8149193789)
- [Vivek Vihar](https://mapcarta.com/N8149193788)
- [Shyam Nagar](https://mapcarta.com/N8149193787)
- [Ram Nagar](https://mapcarta.com/W867387882)
- [Civil Lines](https://mapcarta.com/N6783208321)
- [Railway Station](https://mapcarta.com/N5391527174)
- [Sindhi Camp](https://mapcarta.com/N5391526672)
- [Chandpole](https://mapcarta.com/N8044083221)
- [Chhoti Chaupar](https://mapcarta.com/N8044083222)
- [Badi Chaupar](https://mapcarta.com/N8044083223)
- [Subodh PG](https://mapcarta.com/N2725536819)
- [Kanoria PG](https://mapcarta.com/N3081604833)
- [University of Rajasthan](https://mapcarta.com/W1554719758)
- [VMOU](https://mapcarta.com/N2725287779)
- [Biyani group](https://mapcarta.com/N9926090617)
- [JECRC · Sitapura](https://mapcarta.com/W1312980064)
- [JEC · Kukas](https://mapcarta.com/W237964454)
- [Shankara](https://mapcarta.com/W237964677)

Run `node tests/metro-test.cjs` for all 121 station pairs, venue IDs, coordinate bounds and distance checks. Browser tests also cover offline navigation, address fallback and returning to a selected listing.
