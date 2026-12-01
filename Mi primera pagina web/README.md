# Mi primera página web — Registro de Eventos (Web U4.2)

Aplicación web de eventos automotrices con validación del lado del cliente y registro mediante `POST /api/eventos/registros`.

## Operación implementada

- **Vista principal de la operación:** `evento.html`
- **Lógica de validación y envío:** `evento.js`
- **Servidor local:** `server.js`, sin dependencias externas.
- **Descripción:** El formulario valida nombre, correo, edad, evento y ubicación; envía los datos como JSON a `http://127.0.0.1:3000/api/eventos/registros` y muestra el resultado del servidor. Los registros duplicados se identifican por correo y evento.

## Iniciar y usar

1. Instala Node.js si aún no está instalado.
2. Desde esta carpeta, inicia el servidor con `npm start` y déjalo ejecutándose. Escucha en `http://127.0.0.1:3000`.
3. Abre `evento.html` en un navegador y envía el formulario. La URL del endpoint está en el atributo `data-api-url` del formulario.

El endpoint responde `201` cuando crea un registro, `400` si el JSON o los datos no son válidos, y `409` si ya existe un registro para el mismo correo y evento. Los registros se guardan en memoria y se reinician al apagar el servidor.

## Respuestas HTTP y manejo en el cliente

- **`201 Created` (`response.ok === true`):** Crea el registro en memoria y muestra el mensaje de confirmación junto con el objeto JSON devuelto (incluyendo su `id`).
- **`400 Bad Request` (`response.ok === false`):** Rechaza el envío cuando el JSON o los datos no son válidos en el servidor y muestra el mensaje de error correspondiente. Nota: los campos inválidos detectados por la validación previa en `evento.js` se detienen en el cliente antes de ejecutar `fetch()`.
- **`409 Conflict` (`response.ok === false`):** Rechaza registros duplicados para el mismo correo y evento mostrando _"Ya existe un registro para este correo y evento."_ sin duplicar datos.
- **Sin respuesta HTTP (fallo de red / servidor detenido):** El bloque `catch` captura el error de conexión y muestra _"No se pudo conectar con el servidor. Comprueba que esté iniciado en http://127.0.0.1:3000."_ rehabilitando el botón de envío.

Los registros se almacenan en memoria mientras el servidor está activo y se reinician al detener `server.js`.

## Estructura del proyecto

- `index.html` — Página de inicio.
- `evento.html` — Vista con el formulario de registro al evento y áreas de estado/resumen JSON.
- `evento.js` — Script encargado de leer los datos, validar reglas, gestionar errores en el DOM y construir el JSON.
- `server.js` — API HTTP local para validar y registrar envíos.
- `package.json` — Comando `npm start`.
- `multimedia.html` — Galería multimedia.
- `css/estilos.css` — Hoja de estilos del sitio.
- `README.md` — Documentación de la operación, ejecución y diagnóstico del servidor.
