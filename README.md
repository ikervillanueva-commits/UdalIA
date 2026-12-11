# UdalIA

Observatorio municipal abierto, con Gorliz (Bizkaia) como municipio piloto. El proyecto es una iniciativa independiente y no representa al Ayuntamiento ni a los organismos estadísticos.

## Estado

Fase 1: base técnica para comprobar fuentes oficiales. El código consulta series del INE, inspecciona el catálogo de Eustat y obtiene indicadores municipales de Udalmap. Una entrada de catálogo de Eustat no se considera prueba de que una tabla contenga datos de Gorliz; eso se verifica consultando cada tabla candidata.

El catálogo se genera con `npm run build:catalog`. El panel muestra su recuento y la fecha y fuente de cada serie.

## Requisitos

- Node.js 20.18.3 o posterior.

## Panel local

Ejecuta `npm run dev` y abre [el panel de Gorliz](http://127.0.0.1:8787/). Incluye el resumen de población, un buscador por texto y fuente, un gráfico con selección de periodo, una tabla de valores y la descarga en CSV.

En móvil, **Secciones** abre los cuadros de mando. El comparador presenta el gráfico antes de las tablas, que se pueden desplazar lateralmente. El sitio incluye un manifiesto e iconos para añadir UdalIA a la pantalla de inicio desde un navegador compatible.

El cuadro de mando municipal destaca cinco indicadores con su último dato, fuente y cambio respecto a la observación anterior. Cada tarjeta abre la serie correspondiente. Una ficha puede mostrar periodos distintos de los de otra ficha.

La cabecera da acceso a un cuadro de mando por tema: [Población](http://127.0.0.1:8787/#poblacion), [Vivienda](http://127.0.0.1:8787/#vivienda), [Empleo y economía](http://127.0.0.1:8787/#empleo-economia), [Educación](http://127.0.0.1:8787/#educacion), [Medio ambiente](http://127.0.0.1:8787/#medio-ambiente), [Movilidad](http://127.0.0.1:8787/#movilidad) y [Cultura y equipamientos](http://127.0.0.1:8787/#cultura-equipamientos). Selecciona una tarjeta para cambiar el indicador del gráfico y del comparador.

La vista [Vivienda](http://127.0.0.1:8787/#vivienda) reúne los indicadores clave del parque y del mercado residencial de Gorliz. Las tarjetas muestran la fuente y el periodo y abren el detalle con la evolución, la comparación de valores para un mismo periodo y el cambio entre dos periodos comunes. El enlace al catálogo mantiene disponibles los demás indicadores de vivienda.

El [catálogo de indicadores](http://127.0.0.1:8787/#explorar) está disponible por enlace directo. Cada entrada tiene su propio cuadro de mando. Por ejemplo, [Población total](http://127.0.0.1:8787/#indicador/ine%3ADPOP22651) muestra el último dato, el cambio desde la observación anterior, la cobertura municipal y el comparador.

### Asistente municipal

El botón bajo el título de cada cuadro de mando abre el mismo [asistente municipal](http://127.0.0.1:8787/#asistente). Al abrirlo desde un cuadro, como [Vivienda](http://127.0.0.1:8787/#asistente/vivienda), ofrece sugerencias de ese tema. El tema sirve de contexto para interpretar preguntas ambiguas con `openrouter/free` y la consulta tiene acceso a todo el catálogo. El servidor usa las series oficiales para componer los valores, los periodos y las referencias. Los huecos aparecen como **Sin dato**. Si falta la clave o el servicio de IA falla, el panel identifica la respuesta como consulta directa al catálogo.

Para activar la IA en local, guarda `OPENROUTER_API_KEY=...` en `.dev.vars` en la raíz y reinicia `npm run dev`. Ese archivo está excluido de Git. En un despliegue público, el asistente puede responder desde el catálogo sin clave. Antes de habilitar una clave en Cloudflare, limita las peticiones a la ruta del asistente para proteger la cuota de OpenRouter.

En **Comparar con Gorliz** se puede añadir Plentzia, Barrika, Sopela, Lemoiz, Getxo y Berango al gráfico del indicador seleccionado. El CSV incluye Gorliz y los municipios seleccionados, con una fila por municipio y periodo disponible. La tabla del panel corresponde a Gorliz. Las series de comparación se actualizan con el mismo comando que el catálogo.

**Cambios en el mismo periodo** usa dos fechas con observaciones para Gorliz y para cada municipio con serie que se haya seleccionado. Muestra los valores inicial y final, el cambio por municipio y la diferencia entre ese cambio y el de Gorliz. El cambio puede verse en la unidad original o como porcentaje del valor inicial (si es positivo). Las diferencias entre porcentajes se expresan en puntos porcentuales.

## API local

El mismo servidor ofrece el [catálogo de Gorliz en JSON](http://127.0.0.1:8787/api/indicators). El servidor escucha en el equipo local.

| Ruta | Resultado |
|---|---|
| `GET /api/health` | Municipio y fecha de extracción |
| `GET /api/indicators?q=población&source=INE` | Búsqueda sin distinción de mayúsculas ni tildes. Ambos filtros son opcionales |
| `GET /api/indicators/ine:DPOP22651` | Metadatos de origen y serie de población por periodo |
| `GET /api/indicators/ine:DPOP22651?compare=1` | Serie de Gorliz y series del mismo indicador en los seis municipios cercanos |
| `GET /api/indicators/ine:DPOP22651?format=csv` | Descarga de la serie en CSV |
| `GET /api/indicators/ine:DPOP22651?format=csv&municipality=48077&municipality=48014` | Un CSV con Gorliz, Plentzia y Barrika |

La API sirve la copia generada con `npm run build:catalog`. El campo `retrievedAt` indica cuándo se descargaron los datos de las fuentes y puede diferir del periodo de cada cifra. Para actualizar la copia, regenera el catálogo y reinicia el servidor local. El módulo `src/worker.js` es también el punto de entrada definido en `wrangler.json` para Cloudflare Workers.

## Comandos

```powershell
npm test
npm run validate:sources
npm run build:catalog
```

La validación escribe `reports/source-validation.json`. Las peticiones externas necesitan acceso a Internet desde el equipo que ejecuta los comandos.

La revisión de compatibilidad con Workers está en [`docs/cloudflare-compatibility.md`](docs/cloudflare-compatibility.md). Esta fase no incluye un despliegue en Cloudflare.

## Decisiones de datos

- Código INE de Gorliz: `48043`.
- Código de municipio para Eustat: se conserva como `48043`; el conector puede adaptarse cuando se compruebe el código de la tabla concreta.
- Los resultados de INE y Eustat se mantienen separados; no se fusionan series sin revisar operación estadística, periodo y metodología.
- No se incluyen datos ficticios en el producto.

## Fuentes

### Vivienda

- **INE**. El [Censo de 2021, tabla 59531](https://datos.gob.es/es/catalogo/ea0042823-viviendas-segun-su-intensidad-de-uso-identificador-api-59531) permite comparar vivienda vacía, bajo consumo y uso esporádico para los siete municipios. El porcentaje de viviendas vacías divide el recuento de vacías entre el total publicado en esa tabla. El INE también publica [viviendas y plazas turísticas](https://www.ine.es/jaxiT3/Tabla.htm?t=39363).
- **Ayuntamiento de Gorliz**. El [diagnóstico de vivienda, tabla 28](https://www.euskadi.eus/contenidos/anuncio_tablon/inf_4489315/es_def/adjuntos/ITZULPENA_Gorliz_ZT_Diagnostico_y_MemoriaJustificativa_CAS_PDF.pdf#page=58) cuenta viviendas sin personas empadronadas en 2025. El plan municipal plantea contrastar el padrón con los consumos para identificar las viviendas vacías. La [encuesta vasca sobre el uso de la vivienda](https://www.euskadi.eus/estadistica/tablas-estadisticas-de-la-estadistica-sobre-vivienda-vacia-de-cae/web01-sede/es/) no ofrece un recuento comparable más reciente para Gorliz.
- **Eustat**. [Parque de viviendas](https://es.eustat.eus/estadisticas/tema_443/opt_3/tipo_4/ti_parque-de-viviendas/temas.html) y [referencia del precio del alquiler](https://es.eustat.eus/alquiler_vivienda.html). Las viviendas no principales incluyen viviendas que pueden estar en uso.
- **Mercado**. [Compraventas por municipio](https://boletinestadistico.transportes.gob.es/2?orden=34000000) (MIVAU), [precios publicados de compraventa](https://observatoriovivienda.euskadi.eus/informes-de-resultados-de-la-estadistica-de-compraventa-de-inmuebles-ecvi/webovv00-content/es/) (ECVI) y [contratos y rentas de alquiler](https://apps.euskadi.eus/contenidos/estadistica/122417_emal_tablas_estad/es_def/index.shtml) (EMAL). La cobertura municipal varía por operación.
- **Udalmap**. Series de demanda, vivienda protegida, licencias y características de la vivienda. Su serie histórica de desocupación se mantiene como un indicador independiente del censo.

Para actualizar los datos de vivienda incorporados desde descargas, ejecuta `node scripts/import-housing-data.js` y regenera el catálogo. En Windows, si la conexión requiere los certificados del sistema, Node 24 admite `node --use-system-ca scripts/import-housing-data.js`. Para las tablas XLS de MIVAU y ODS de EMAL, `python scripts/import-housing-market.py <carpeta>` usa `xlrd` y las descargas originales nombradas `udalia-34010210.xls` a `udalia-34010250.xls` y `udalia-emal.ods`. Los valores transcritos de informes indican su edición y cobertura.

- [INE, tabla 2905](https://www.ine.es/jaxiT3/Tabla.htm?t=2905)
- [Eustat, Banco de datos](https://es.eustat.eus/openapi/openapi.html)
- [Udalmap, API REST](https://api.euskadi.eus/udalmap/indicators/municipalities/48043?lang=SPANISH)
