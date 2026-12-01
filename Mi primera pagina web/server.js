const http = require("node:http");
const { randomUUID } = require("node:crypto");

const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 3000);
const RUTA_REGISTROS = "/api/eventos/registros";
const EVENTOS_PERMITIDOS = [
    "Expo de Autos",
    "Arrancones 1/4 de milla",
    "Competicion SPL"
];
const UBICACIONES_PERMITIDAS = ["Ixtlayork", "Jiquiyork", "Toluca"];
const registrosCreados = new Set();

function responder(respuesta, estado, contenido) {
    respuesta.writeHead(estado, { "Content-Type": "application/json; charset=utf-8" });
    respuesta.end(JSON.stringify(contenido));
}

function leerJson(solicitud) {
    return new Promise((resolve, reject) => {
        let cuerpo = "";
        solicitud.setEncoding("utf8");
        solicitud.on("data", fragmento => {
            cuerpo += fragmento;
        });
        solicitud.on("end", () => {
            try {
                resolve(JSON.parse(cuerpo));
            } catch (error) {
                reject(error);
            }
        });
        solicitud.on("error", reject);
    });
}

function validarRegistro(datos) {
    const errores = {};
    const nombre = typeof datos.nombre === "string" ? datos.nombre.trim() : "";
    const email = typeof datos.email === "string" ? datos.email.trim() : "";
    const edad = datos.edad;

    if (nombre.length < 3) errores.nombre = "Escribe un nombre de al menos 3 caracteres.";
    if (!email || !email.includes("@") || !email.includes(".")) {
        errores.email = "Escribe un correo electrónico válido.";
    }
    if (!Number.isInteger(edad) || edad < 18 || edad > 99) {
        errores.edad = "La edad debe ser un número entero entre 18 y 99.";
    }
    if (!EVENTOS_PERMITIDOS.includes(datos.evento)) {
        errores.evento = "Selecciona un evento válido.";
    }
    if (!UBICACIONES_PERMITIDAS.includes(datos.ubicacion)) {
        errores.ubicacion = "Selecciona una ubicación válida.";
    }
    if (datos.genero != null && !["masculino", "femenino"].includes(datos.genero)) {
        errores.genero = "Selecciona un género válido.";
    }

    return errores;
}

const servidor = http.createServer(async (solicitud, respuesta) => {
    respuesta.setHeader("Access-Control-Allow-Origin", "*");
    respuesta.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    respuesta.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (solicitud.method === "OPTIONS") {
        respuesta.writeHead(204);
        respuesta.end();
        return;
    }

    if (solicitud.url !== RUTA_REGISTROS) {
        responder(respuesta, 404, { mensaje: "Ruta no encontrada." });
        return;
    }

    if (solicitud.method !== "POST") {
        respuesta.setHeader("Allow", "POST, OPTIONS");
        responder(respuesta, 405, { mensaje: "Este endpoint solo acepta POST." });
        return;
    }

    let datos;
    try {
        datos = await leerJson(solicitud);
    } catch (error) {
        responder(respuesta, 400, { mensaje: "El cuerpo de la solicitud debe ser JSON válido." });
        return;
    }

    if (!datos || typeof datos !== "object" || Array.isArray(datos)) {
        responder(respuesta, 400, { mensaje: "El cuerpo debe contener un objeto JSON." });
        return;
    }

    const errores = validarRegistro(datos);
    if (Object.keys(errores).length > 0) {
        responder(respuesta, 400, {
            mensaje: "Revisa los datos del registro.",
            errores
        });
        return;
    }

    const emailNormalizado = datos.email.trim().toLowerCase();
    const claveRegistro = `${emailNormalizado}:${datos.evento}`;
    if (registrosCreados.has(claveRegistro)) {
        responder(respuesta, 409, {
            mensaje: "Ya existe un registro para este correo y evento."
        });
        return;
    }

    registrosCreados.add(claveRegistro);
    responder(respuesta, 201, {
        mensaje: "Registro creado correctamente.",
        registro: {
            id: randomUUID(),
            nombre: datos.nombre.trim(),
            email: emailNormalizado,
            edad: datos.edad,
            genero: datos.genero || null,
            evento: datos.evento,
            ubicacion: datos.ubicacion
        }
    });
});

servidor.listen(PORT, HOST, () => {
    console.log(`Servidor de registros disponible en http://${HOST}:${PORT}`);
});
