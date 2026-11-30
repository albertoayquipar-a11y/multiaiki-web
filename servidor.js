/* ===========================================================
   Multi/ATE — servidor para ver la web en esta computadora
   Node puro, sin instalar nada:   node servidor.js
   Luego abre:                     http://localhost:4600
   Esto es SOLO para mirar y probar. En internet la web la sirve
   el hosting (Vercel/Netlify), este archivo no se usa allá.
   =========================================================== */

const http = require("http");
const fs   = require("fs");
const path = require("path");

const PUERTO = 4600;
const RAIZ   = __dirname;

const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css":  "text/css; charset=utf-8",
  ".js":   "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg":  "image/svg+xml",
  ".jpg":  "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png":  "image/png",
  ".webp": "image/webp",
  ".ico":  "image/x-icon",
  ".txt":  "text/plain; charset=utf-8"
};

http.createServer((pedido, respuesta) => {
  let ruta = decodeURIComponent(pedido.url.split("?")[0]);
  if (ruta === "/") ruta = "/index.html";

  // Nadie sale de la carpeta del proyecto.
  const archivo = path.join(RAIZ, path.normalize(ruta).replace(/^(\.\.[/\\])+/, ""));
  if (!archivo.startsWith(RAIZ)) {
    respuesta.writeHead(403).end("Fuera de la carpeta");
    return;
  }

  fs.readFile(archivo, (err, datos) => {
    if (err) {
      respuesta.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      respuesta.end("<h1>404</h1><p>No existe: " + ruta + "</p>");
      return;
    }
    respuesta.writeHead(200, {
      "Content-Type": TIPOS[path.extname(archivo).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    respuesta.end(datos);
  });
}).listen(PUERTO, () => {
  console.log("Multi/ATE web  ->  http://localhost:" + PUERTO);
  console.log("Panel          ->  http://localhost:" + PUERTO + "/panel.html");
  console.log("(Ctrl+C para parar)");
});
