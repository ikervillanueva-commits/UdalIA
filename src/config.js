export const MUNICIPALITY = Object.freeze({
  name: "Gorliz",
  ineCode: "48043",
  provinceCode: "48",
  autonomousCommunityCode: "16",
  eustatMunicipalityCode: "48043",
});

export const NEARBY_MUNICIPALITIES = [
  { code: "48077", name: "Plentzia" },
  { code: "48014", name: "Barrika" },
  { code: "48085", name: "Sopela" },
  { code: "48056", name: "Lemoiz" },
  { code: "48044", name: "Getxo" },
  { code: "48016", name: "Berango" },
];

export const SOURCES = Object.freeze({
  ine: {
    name: "Instituto Nacional de Estadística (INE)",
    url: "https://servicios.ine.es/wstempus/js/es/DATOS_TABLA/2905?tip=AM",
    tableId: "2905",
    referenceUrl: "https://www.ine.es/jaxiT3/Tabla.htm?t=2905",
  },
  eustat: {
    name: "Eustat",
    url: "https://www.eustat.eus/bankupx/api/v1/es/DB",
    referenceUrl: "https://es.eustat.eus/openapi/openapi.html",
  },
  udalmap: {
    name: "Udalmap / Open Data Euskadi",
    url: "https://api.euskadi.eus/udalmap/indicators/municipalities/48043?lang=SPANISH",
    catalogueUrl: "https://api.euskadi.eus/udalmap/indicators",
    referenceUrl: "https://www.euskadi.eus/gobierno-vasco/atencion-ciudadania-servicios-digitales/-/apis-open-data/",
  },
});
