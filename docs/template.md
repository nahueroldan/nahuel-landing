# Plantilla de landing

Este repo es la plantilla para crear landings nuevas para clientes. Todo lo que cambia entre landings vive en `src/content/site/{es,en}.json` y en `src/content/projects/`; el diseño no se toca.

## Flujo en 5 pasos

1. **Generar.** Desde este repo:
   ```sh
   npm run new -- ../landing-cliente --name "Cliente" --email hola@cliente.com [--lang es|en|both] [--site-url https://cliente.com] [--whatsapp https://wa.me/549...] [--linkedin https://www.linkedin.com/company/...]
   ```
   Copia el repo (sin `.git`, `node_modules`, `dist`, `.astro`, `.vercel`, `.env*`), pone el `name` del `package.json` en el slug del cliente, reemplaza marca y contacto, vacía los logos de empresas, deja un solo proyecto de ejemplo y hace `git init -b main` con un commit inicial. Falla con un mensaje claro si falta `--name` o `--email`, o si el destino ya existe y no está vacío.
2. **Editar el JSON.** En el destino: `npm install`, `npm run dev` y reescribir `es.json` y `en.json`. Todo el copy de ejemplo empieza con `[Editar]` (en inglés `[Edit]`); buscá ese prefijo y borralo al reescribir. Con `--lang es` o `--lang en`, el otro idioma queda marcado `[Traducir]` / `[Translate]` (el sitio sigue sirviendo los dos idiomas: traducilo, o dejalo como copia revisada).
3. **Logos y OG.** Si el cliente tiene empresas para mostrar, copiá los logos a `public/logos/` y agregalos a `companies.items` (con `logo: "/logos/archivo.svg"`; si querés que se vean al tamaño correcto, sumá sus medidas en `logoSize` de `src/pages/[lang]/index.astro`). Con `companies.items` vacío la sección no se muestra. Regenerá la imagen social con `npm run og` (necesita Chromium, ver README); la que trae la plantilla es de la landing original.
4. **Crear el repo.** Con la skill `new-project` (repo privado, guardas contra push a main, CI, PR inicial).
5. **Deploy en Vercel.** Importar el repo, definir `SITE_URL` con el dominio real (y `SITE_STRICT=1` en producción) y asignar el dominio.

## Qué archivos tocar

| Archivo | Para qué |
|---|---|
| `src/content/site/es.json`, `en.json` | Marca (`brand`), textos, contacto, FAQ, presupuesto. Misma estructura en los dos |
| `src/content/projects/*.md` | Un archivo por proyecto e idioma (`lang`, `order`, `title`, `summary`, `stack`, `link`) |
| `public/logos/`, `companies.items` | Logos de empresas (opcional) |
| `public/og.png` | Se regenera con `npm run og` |
| `public/favicon.svg`, `favicon.ico` | Reemplazar por los del cliente |
| `src/styles/global.css` | Solo si el cliente pide otro color de acento |

No hace falta tocar componentes ni páginas.

## Checklist de entrega al cliente

- [ ] No queda ningún `[Editar]`, `[Edit]`, `[Traducir]` ni `[Translate]` en los JSON (`grep -rn "\[Edit\|\[Trad" src`)
- [ ] `brand` completo (nombre, cargo, temas, color, titular del copyright) y contacto real (email, WhatsApp, LinkedIn)
- [ ] Política de privacidad revisada con los datos del cliente
- [ ] `og.png` regenerado y favicon propio
- [ ] Sin logos ni textos de la landing original (`grep -rin "nahuel" .`)
- [ ] `SITE_URL` y `SITE_STRICT=1` definidos en Vercel; el build no contiene `example.com`
- [ ] `npm run typecheck`, `npm test`, `npm run build` y `npm run smoke` en verde, y CI verde en el PR
- [ ] Revisado en móvil y escritorio, navegación por teclado y con movimiento reducido
- [ ] Dominio asignado, HTTPS activo y el enlace `mailto` de contacto probado
- [ ] El cliente recibe el acceso al repo y a Vercel
