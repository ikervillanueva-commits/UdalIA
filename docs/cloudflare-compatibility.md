# Compatibilidad con Cloudflare Workers

Revisión de escritorio: 10 de diciembre de 2026.

## Resultado

Los conectores de `src/` usan `fetch`, `Headers`, `Response`, `AbortSignal.timeout`, `JSON` y `TextEncoder`. Son APIs web disponibles en Cloudflare Workers. Las solicitudes solo se realizan cuando se llama a cada conector, así que deben invocarse desde el manejador de una petición Worker. El código de `scripts/` y las pruebas sí usa APIs de Node y queda fuera del runtime desplegado.

Eustat requiere una petición HTTP `POST` con JSON para consultar PxWeb; Workers admite `fetch()` con método, cabeceras y cuerpo. INE y Udalmap se consultan mediante `GET`.

## Límite de esta revisión

Se validó la lógica de los conectores en Node y se consultaron las tres fuentes desde este equipo. No se instaló Wrangler, no se ejecutó el código en `workerd` y no se publicó un Worker. Por tanto, esto confirma compatibilidad por APIs utilizadas, no una prueba de despliegue.

## Referencias oficiales

- [Cloudflare Workers: Fetch](https://developers.cloudflare.com/workers/runtime-apis/fetch/)
- [Cloudflare Workers: JavaScript y estándares web](https://developers.cloudflare.com/workers/runtime-apis/web-standards/)
- [Cloudflare Workers: Fetch handler](https://developers.cloudflare.com/workers/runtime-apis/handlers/fetch/)
