"""Import official municipal series from downloaded MIVAU XLS and EMAL ODS files."""

import argparse
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile

import xlrd


ROOT = Path(__file__).resolve().parents[1]
PLACES = {
    "48043": "Gorliz", "48077": "Plentzia", "48014": "Barrika",
    "48085": "Sopelana", "48056": "Lemoiz", "48044": "Getxo", "48016": "Berango",
}
SALES = {
    "34010210": "Compraventas de viviendas",
    "34010220": "Compraventas de viviendas libres",
    "34010230": "Compraventas de viviendas protegidas",
    "34010240": "Compraventas de viviendas nuevas",
    "34010250": "Compraventas de viviendas de segunda mano",
}
TABLE = "urn:oasis:names:tc:opendocument:xmlns:table:1.0"
TEXT = "urn:oasis:names:tc:opendocument:xmlns:text:1.0"
OFFICE = "urn:oasis:names:tc:opendocument:xmlns:office:1.0"


def sales_series(path, table_id, name):
    sheet = xlrd.open_workbook(path).sheet_by_index(0)
    if "por municipios" not in str(sheet.cell_value(7, 1)):
        raise ValueError(f"No se reconoce la tabla {table_id}")
    columns = {}
    year = None
    for column in range(3, sheet.ncols):
        year_label = re.search(r"\b\d{4}\b", str(sheet.cell_value(10, column)))
        if year_label:
            year = year_label[0]
        quarter = re.match(r"[1-4]", str(sheet.cell_value(12, column)).strip())
        if year and quarter:
            columns[column] = f"{year}-T{quarter[0]}"
    values = {}
    for code, place in PLACES.items():
        rows = [i for i in range(13, sheet.nrows)
                if str(sheet.cell_value(i, 1)).strip().casefold() == place.casefold()]
        if len(rows) != 1:
            raise ValueError(f"Se esperaba una fila de {place} en {table_id}")
        values[code] = [
            {"period": period, "value": int(sheet.cell_value(rows[0], column))}
            for column, period in columns.items()
            if sheet.cell_type(rows[0], column) == xlrd.XL_CELL_NUMBER
        ]
    return {
        "id": f"mivau:{table_id}", "source": "MIVAU", "sourceId": table_id,
        "name": name, "unit": "operaciones",
        "referenceUrl": "https://boletinestadistico.transportes.gob.es/2?orden=34000000",
        "retrievalUrl": f"https://cdn.transportes.gob.es/estadistica/BoletinOnline2/{table_id}.xls",
        "note": "Compraventas formalizadas ante notario. El último trimestre puede ser provisional.",
        "byMunicipality": values,
    }


def emal_series(path):
    with ZipFile(path) as workbook:
        content = ET.fromstring(workbook.read("content.xml"))
    tables = {table.get(f"{{{TABLE}}}name"): table for table in content.iter(f"{{{TABLE}}}table")}
    source_url = "https://apps.euskadi.eus/contenidos/estadistica/122417_emal_tablas_estad/es_def/index.shtml"
    metrics = [
        ("T2_1", "fianzas", "Fianzas de nuevos alquileres de vivienda habitual", "Alquileres vigentes de vivienda habitual", "contratos", 124),
        ("T2_2", "renta", "Renta mensual media de nuevos alquileres de vivienda habitual", "Renta mensual media de alquileres vigentes", "€/mes", 810.1),
        ("T2_3", "m2", "Renta media por m² de nuevos alquileres de vivienda habitual", "Renta media por m² de alquileres vigentes", "€/m² al mes", 10.1),
    ]
    for table_id, key, name, active_name, unit, plentzia in metrics:
        rows = tables[table_id].findall(f"{{{TABLE}}}table-row")
        header = " ".join("".join(p.itertext()) for p in rows[0].iter(f"{{{TEXT}}}p"))
        if "año de inicio del contrato" not in header:
            raise ValueError(f"No se reconoce la tabla EMAL {table_id}")
        years = [value for p in rows[1].iter(f"{{{TEXT}}}p")
                 if re.fullmatch(r"\d{4}", value := "".join(p.itertext()))]
        dates = ["".join(p.itertext()) for p in rows[2].iter(f"{{{TEXT}}}p")]
        if dates != ["31/12/2025", "31/03/2026"]:
            raise ValueError(f"No se reconocen las fechas de contratos vigentes en EMAL {table_id}")
        values = {code: [] for code in PLACES}
        active = {code: [] for code in PLACES}
        for row in rows[2:]:
            cells = []
            for cell in row:
                marker = cell.get(f"{{{OFFICE}}}value")
                label = "".join("".join(p.itertext()) for p in cell.iter(f"{{{TEXT}}}p"))
                repeat = int(cell.get(f"{{{TABLE}}}number-columns-repeated", "1"))
                cells.extend([(label, marker)] * min(repeat, len(years) + 5))
                if len(cells) >= len(years) + 5:
                    break
            if not cells or cells[0][0] not in values:
                continue
            values[cells[0][0]] = [
                {"period": year, "value": float(marker)}
                for year, (_, marker) in zip(years, cells[2:]) if marker is not None
            ]
            active_cells = cells[2 + len(years):]
            if active_cells and active_cells[0] == ("", None):
                active_cells = active_cells[1:]
            active[cells[0][0]] = [
                {"period": period, "value": float(marker)}
                for period, (_, marker) in zip(["2025-T4", "2026-T1"], active_cells)
                if marker is not None
            ]
        if not values["48043"]:
            raise ValueError(f"No se encontraron observaciones de Gorliz en EMAL {table_id}")
        yield {
            "id": f"gobierno-vasco:emal:{key}", "source": "Gobierno Vasco", "sourceId": f"EMAL {table_id}",
            "name": name, "unit": unit, "referenceUrl": source_url,
            "note": "EMAL, vivienda habitual colectiva libre, por año de inicio del contrato. La tabla municipal anual cubre municipios de más de 5.000 habitantes.",
            "byMunicipality": values,
        }
        # EMAL report, Bilbao metropolitan area, p. 29. Plentzia is published
        # here separately from the municipal workbook for towns over 5,000.
        active["48077"] = [{"period": "2026-T1", "value": plentzia}]
        yield {
            "id": f"gobierno-vasco:emal:vigentes:{key}", "source": "Gobierno Vasco",
            "sourceId": f"EMAL {table_id} · contratos vigentes",
            "name": active_name, "unit": unit,
            "referenceUrl": "https://observatoriovivienda.euskadi.eus/contenidos/documentacion/122417_informe_emal_2026t1/es_def/Informe-EMAL-trimestral.pdf#page=29",
            "note": "Alquiler libre de vivienda habitual colectiva vigente al cierre del trimestre. La cobertura municipal varía por periodo.",
            "byMunicipality": active,
        }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Carpeta con udalia-<tabla>.xls y udalia-emal.ods")
    args = parser.parse_args()
    data = [sales_series(args.directory / f"udalia-{table}.xls", table, name)
            for table, name in SALES.items()]
    data.extend(emal_series(args.directory / "udalia-emal.ods"))
    output = ROOT / "src/catalog/housing-market.json"
    output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for series in data:
        print(series["id"], series["byMunicipality"]["48043"][-1])
