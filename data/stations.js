// Optical ground stations (real sites). Coordinates are approximate (to ~0.01°)
// and taken from public sources — check them against each operator before
// relying on them for anything beyond visualisation.
//
// cloudMean: a rough long-run cloud fraction (0–1) used ONLY in "Simulated"
// cloud mode when live weather is unavailable. Illustrative, not climatology data.
window.STATIONS = [
  { id: "ogs-tenerife", short: "Tenerife", name: "ESA Optical Ground Station", place: "Izaña, Tenerife, Spain", operator: "ESA / IAC", lat: 28.300, lon: -16.512, altM: 2390, role: "Optical comms + QKD", cloudMean: 0.25 },
  { id: "octl", short: "Table Mtn",         name: "OCTL (LCRD OGS-1)",          place: "Table Mountain, California, USA", operator: "NASA JPL", lat: 34.382, lon: -117.683, altM: 2286, role: "Optical comms", cloudMean: 0.30 },
  { id: "ogs2-maui", short: "Haleakalā",    name: "LCRD OGS-2",                 place: "Haleakalā, Maui, Hawaiʻi, USA", operator: "NASA / MIT LL", lat: 20.708, lon: -156.257, altM: 3050, role: "Optical comms", cloudMean: 0.35 },
  { id: "palomar", short: "Palomar",      name: "Palomar Hale Telescope (DSOC)", place: "Palomar Mountain, California, USA", operator: "Caltech / NASA JPL", lat: 33.356, lon: -116.865, altM: 1712, role: "Deep-space optical downlink", cloudMean: 0.30 },
  { id: "dlr-op", short: "Oberpfaffenhofen",       name: "DLR Optical Ground Station",  place: "Oberpfaffenhofen, Germany", operator: "DLR", lat: 48.086, lon: 11.280, altM: 650, role: "Optical comms", cloudMean: 0.65 },
  { id: "nict", short: "Tokyo (NICT)",         name: "NICT Optical Ground Station", place: "Koganei, Tokyo, Japan", operator: "NICT", lat: 35.710, lon: 139.488, altM: 75, role: "Optical comms", cloudMean: 0.50 },
  { id: "matera", short: "Matera",       name: "Matera Laser Ranging Observatory", place: "Matera, Italy", operator: "ASI", lat: 40.649, lon: 16.705, altM: 536, role: "Laser ranging + QKD", cloudMean: 0.40 },
  { id: "meo", short: "Caussols",          name: "MéO Laser Station",           place: "Caussols, France", operator: "Observatoire de la Côte d'Azur", lat: 43.755, lon: 6.922, altM: 1323, role: "Laser ranging + optical comms", cloudMean: 0.40 },
  { id: "stromlo", short: "Mt Stromlo",      name: "Mount Stromlo OGS",           place: "Canberra, Australia", operator: "ANU", lat: -35.316, lon: 149.010, altM: 770, role: "Optical comms", cloudMean: 0.50 },
  { id: "helmos", short: "Helmos",       name: "Helmos OGS",                  place: "Mt Helmos, Greece", operator: "National Observatory of Athens", lat: 37.985, lon: 22.198, altM: 2340, role: "Optical comms", cloudMean: 0.40 },
  { id: "skinakas", short: "Skinakas",     name: "Skinakas OGS",                place: "Crete, Greece", operator: "FORTH / Univ. of Crete", lat: 35.212, lon: 24.899, altM: 1750, role: "Optical comms", cloudMean: 0.35 },
  { id: "teranet", short: "Perth",      name: "TeraNet OGS-1",               place: "Perth, Australia", operator: "Univ. of Western Australia", lat: -31.981, lon: 115.817, altM: 30, role: "Optical comms", cloudMean: 0.35 },
  { id: "graz", short: "Graz",         name: "Graz Lustbühel",              place: "Graz, Austria", operator: "Austrian Academy of Sciences", lat: 47.067, lon: 15.493, altM: 495, role: "Laser ranging", cloudMean: 0.60 },
  { id: "zimmerwald", short: "Zimmerwald",   name: "Zimmerwald Observatory",      place: "Bern, Switzerland", operator: "AIUB", lat: 46.877, lon: 7.465, altM: 951, role: "Laser ranging", cloudMean: 0.60 }
];
