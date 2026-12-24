# Jaipur Metro to campus

## Comparing exits offline

Pick a boarding station and a campus. Switch between **First train** and **Last train** to see two published examples. Open **Compare metro exits** and set a metro fare limit. Select a station in the comparison to update the map, stop list and onward link. A manually selected exit remains available even if it is outside the limit. The limit applies only to the comparison.

For example, choose SS Jain Subodh PG College, Badi Chaupar and the first train. A ₹10 cap leaves the option of going one stop to Chhoti Chaupar or continuing from Badi Chaupar without entering the metro. Neither has a confirmed onward road route. At ₹15, Sindhi Camp also appears. Shorter straight-line distance can still mean a slower road journey.

### Evidence and assumptions

- [JMRC public timetable, effective 24 August 2023, page 2](https://transport.rajasthan.gov.in/content/dam/transport/metro/Passenger%20Information/Metro%20time%20Table/current%20time%20table.pdf#page=2) supplies first and last train times in each direction. Times are station timetable differences, including the listed time at the exit. They do not include access, queues, waiting for the service, road travel or walking to the gate. There is no estimate for an arbitrary intermediate departure.
- [JMRC standard fare matrix, effective 31 January 2025, section 2.2](https://transport.rajasthan.gov.in/content/dam/transport/metro/Passenger%20Information/MetroFares/Notification%20of%20%20Fare%20Revision%20%20Effective%20from%2031.01.2025.pdf#page=2) gives a single standard fare based on the number of stops. No ride means staying outside the paid area. Entering and exiting the same station can incur a charge. Discounts and onward fares are excluded.
- These are dated examples. Confirm the [operating timetable](https://transport.rajasthan.gov.in/content/transportportal/en/metro/PassengerInformation/MetroTimeTable.html) and [fare notice](https://transport.rajasthan.gov.in/content/transportportal/en/metro/PassengerInformation/MetroFares.html) for your travel date.

### Why two graph searches?

The [routing engine](../rail.js) models 11 stations and 20 directed edges. Each edge uses the difference between two consecutive station times for that direction. Dijkstra computes the train time to every exit. A* resolves the selected leg with a lower bound equal to direct distance multiplied by the smallest observed edge minutes per kilometre in that timetable. The triangle inequality keeps this bound consistent. The small frontier uses a linear scan, giving O(V² + E) search time and O(V + E) space including the graph.

This is one line with a unique simple path between each station pair. Direct slicing is cheaper for that topology. The routing decision here is where to leave the line. The graph design isolates train weights from UI logic. Adding branches or transfers would also require new timetable and fare models.

Fare is calculated on the full leg. It is never summed per edge. After filtering by budget, the engine discards any exit for which another exit is at least as good on rail minutes, fare and direct campus distance and strictly better on one. Remaining options form the Pareto frontier and are ordered by unrounded campus distance. The boarding station is included as a no-ride baseline. This is a comparison of partial journeys, with no claim about door-to-door time, road access or safety.

Select **Plan from a metro station** in a listing or open **Jaipur Metro & campuses** on the home screen. Choose your boarding and exit stations. The guide shows the direction, stop count and intermediate stations. Once cached, this works offline. External sources and Google Maps need an internet connection.

## What the map means

The north-up diagram plots eight approximate campus references and eleven metro stations. Select a marker or use the menus to compare points. The city view uses one scale across Jaipur. The focused view fits the selected pair, so the scale changes. Close points can overlap. The menus remain available for every destination.

Ten of 59 listings have a campus reference. Three university departments share a campus point. The Biyani point represents the group campus. None of these coordinates identifies an exam gate. For the other 49 listings, choose your exit manually and check the onward route by address. No locality centroids are substituted for missing pins.

The guide ranks stations using great-circle distance (Haversine, Earth radius 6,371 km). The shortest straight line may require a longer trip by road. Check [Jaipur Metro](https://transport.rajasthan.gov.in/jmrc/) for service changes.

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
