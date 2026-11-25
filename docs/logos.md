# Logos de empresas

Los logos de `public/logos/` identifican las empresas donde trabajó Nahuel Roldan (uso nominativo). Son marcas registradas de sus respectivos titulares, no son de dominio público, y se muestran solo para indicar la relación laboral. Si una empresa lo pide, se quita el archivo y se borra el campo `logo` en `src/content/site/{es,en}.json`.

| Empresa | Archivo | Origen | Descargado |
|---|---|---|---|
| itti digital | `itti-digital.svg` | https://www.itti.digital/wp-content/uploads/2022/08/itti_logo.svg | 2026-11-24 |
| Digital House | `digitalhouse.svg` | https://cdn.sanity.io/images/dgnn1kqw/production/b8342a0160de820a408affdf910078883f70f11b-169x13.svg (logo de la home de digitalhouse.com) | 2026-11-24 |
| Crehana | `crehana.svg` | https://23946686.fs1.hubspotusercontent-na1.net/hubfs/23946686/logo-color.svg (logo de crehana.com) | 2026-11-24 |
| Atos | `atos.svg` | https://www.atos.ai/logo.svg (atos.net redirige a atos.ai) | 2026-11-25 |
| NTT DATA | `ntt-data.svg` | https://dam.nttdata.com/api/public/content/NTT-DATA-Logo (de la home de nttdata.com) | 2026-11-24 |
| Acsys | `acsys.webp` | https://www.acsyslatam.com/wp-content/uploads/2024/04/logo-acsys-nuevo.png (sitio acsyslatam.com). Confirmado por el dueño el 2026-11-24 | 2026-11-24 |
| Experta ART | `experta.webp` | https://www.experta.com.ar/wp-content/uploads/2025/10/experta-seguros-logo.png | 2026-11-24 |
| IT Resources | `itr.webp` | https://www.itrsa.com.ar/wp-content/uploads/2022/07/Logotipo_ITR_color_WEB_retina.png (sitio itrsa.com.ar; el logo dice "ITR"). Confirmado por el dueño el 2026-11-24; no es de itresources.com, que es otra empresa (Chicago) | 2026-11-24 |

Sin logo (se muestra como texto): Technisys (sitio bloqueado, hoy parte de SoFi).

Cambios pedidos por el dueño el 2026-11-25: Worldline pasa a mostrarse como Atos y Everis como NTT DATA (everis fue absorbida por NTT DATA y hoy usa esa marca).

Procesamiento: los SVG se optimizaron con SVGO (conservando el `viewBox`) y los PNG se convirtieron a WebP lossless recortado al contenido.

Los archivos se revisaron antes de incluirlos: sin `<script>`, atributos de eventos, `foreignObject` ni referencias externas. Se muestran con `<img>`, que nunca ejecuta scripts de un SVG.
