# Web de Multi/ATE — cómo funciona y cómo publicarla

Vitrina informativa de la tienda. **No tiene nada que ver con el POS**: no toca
`pos.db`, no toca ventas, no se instala en las cajas. Es una carpeta aparte con
archivos de texto.

**Sin instalaciones.** No hay `npm install`, no hay `node_modules`, no hay
compilación. Son HTML, CSS y JavaScript sueltos: lo que ves en la carpeta es
exactamente lo que se sube a internet.

---

## 1. Verla en esta computadora

```bash
node servidor.js
```

Y abres `http://localhost:4600`. Para parar: `Ctrl+C`.

También puedes abrir `index.html` con doble clic, pero el panel no funciona así
(el navegador bloquea la lectura de archivos locales). Para el panel usa el
servidor.

---

## 2. Los archivos

| Archivo | Qué es |
|---|---|
| `index.html` | **La web entera.** Todos los textos están aquí adentro. |
| `estilos.css` | Los colores, tipografías y el acomodo. |
| `js/config.js` | **El único archivo que tocas a mano**: WhatsApp, dirección y los datos de la nube. |
| `js/web.js` | Arma los enlaces, abre el menú del celular y trae lo editado desde la nube. |
| `panel.html` + `js/panel.js` | El panel para cambiar textos y fotos sin tocar código. |
| `supabase/esquema.sql` | Lo que hay que correr una vez en Supabase. |
| `CONECTAR-NUBE.bat` | Botón: pegas los dos datos de Supabase, los prueba y los guarda solo. |
| `PROBAR-NUBE.bat` | Botón: revisa que la nube esté bien y avisa qué falta. No cambia nada. |
| `VER-LA-WEB.bat` | Botón: prende el servidor y abre la web en el navegador. |
| `fotos/` | Las fotos. Lee `fotos/LEEME.txt`, ahí están los nombres exactos. |
| `DESIGN.md` | La guía visual. Si alguien cambia el diseño, que lea esto primero. |
| `servidor.js` | Solo para mirar la web en la PC. En internet no se usa. |

### Cómo sabe el panel qué se puede editar

No hay una lista aparte. El panel **lee `index.html`** y toma todo lo que tenga
`data-t` (un texto) o `data-img` (una foto). Si mañana agregas un párrafo nuevo
en el HTML con `data-t="algo" data-etiqueta="Mi párrafo nuevo"`, aparece solo en
el panel. No hay dos listas que se puedan desincronizar.

---

## 3. Ponerla en internet (gratis)

### 3.1 Subir el código a GitHub

Ya está hecho si clonaste esto desde GitHub. Si no:

```bash
git add -A
git commit -m "Cambios de la web"
git push
```

### 3.2 Publicarla con Vercel

1. Entra a **vercel.com** y crea la cuenta con tu GitHub.
2. *Add New → Project* y elige el repositorio **multiate-web**.
3. En *Framework Preset* deja **Other**. No hay nada que compilar: *Build
   Command* vacío y *Output Directory* vacío.
4. *Deploy*. En un minuto tienes algo como `multiate-web.vercel.app`.

Desde ahí, cada `git push` vuelve a publicar sola.

> Netlify sirve igual: arrastras la carpeta y listo. Vercel conviene más porque
> se queda enganchada a GitHub.

### 3.3 Dominio propio (opcional)

Si después compras `multiate.pe` o similar (unos S/ 60–120 al año), se conecta
desde Vercel en *Settings → Domains*. La web no cambia en nada.

---

## 4. El panel para editar tú mismo

### 4.1 Crear la base en la nube

1. Entra a **supabase.com**, crea cuenta (lo más simple: *Continue with GitHub*,
   así no inventas otra clave) y un proyecto nuevo con el plan gratis.
   Región: *South America (São Paulo)*. Guarda la **Database Password** que te
   pide: no se usa para el panel, pero sirve si algún día tocas la base directo.
2. *SQL Editor* → pega todo el contenido de `supabase/esquema.sql` → **Run**.
3. *Project Settings → API* → copia:
   - **Project URL** (algo como `https://abcdefgh.supabase.co`)
   - la clave **anon public**
4. Doble clic a **CONECTAR-NUBE.bat**, pegas los dos datos y él los prueba y los
   guarda en `js/config.js` (deja una copia `.bak` por si acaso). Si prefieres,
   también puedes escribirlos a mano en ese archivo.
5. Doble clic a **PROBAR-NUBE.bat** para confirmar que todo quedó bien: revisa
   que la tabla exista, que el balde de fotos se vea, y —lo importante— que
   **nadie pueda escribir sin iniciar sesión**.

> La clave `anon` es pública a propósito, va dentro de la web y la puede ver
> cualquiera. No es la contraseña de nada: lo que protege los datos son las
> reglas del `esquema.sql` (cualquiera lee, solo tú escribes). La que **nunca**
> se copia a ningún archivo es la `service_role`.

### 4.2 Crear tu usuario

1. *Authentication → Users → Add user*: tu correo y una clave.
2. Marca el correo como confirmado (o apaga *Confirm email* en
   *Authentication → Providers → Email*), si no el panel no te deja entrar.
3. **Apaga *Enable sign-ups*** en esa misma pantalla, para que nadie más pueda
   crearse una cuenta.

### 4.3 Usarlo

Entras a `tudominio.com/panel.html` con tu correo y clave. Cambias el texto que
quieras, subes fotos y tocas **Guardar cambios**. La web pública lo muestra al
refrescar — no hace falta volver a publicar nada.

Lo guardado en la nube **pisa** lo que dice `index.html`. Si quieres volver a
dejar un texto como estaba, bórralo de la tabla `contenido` en Supabase.

---

## 5. Lo que falta y conviene saber

- **Las fotos.** La web está armada pero vacía de fotos reales. Hasta que las
  pongas se ven huecos rayados a propósito. Es lo que más cambia el resultado:
  lee `fotos/LEEME.txt`.
- **El horario** (`Lunes a sábado · 8:00 a. m. a 7:00 p. m.`) está puesto como
  suposición. Corrígelo en `index.html` o desde el panel.
- **No hay precios** y es deliberado: cambian seguido y una web con precios
  viejos hace perder clientes. El camino es el WhatsApp.
- **No hay carrito ni cuentas de cliente.** Si algún día quieres pedidos en
  línea, eso es otra etapa.
