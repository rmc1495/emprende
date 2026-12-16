# emprende

Sitio de COTE EMPRENDE publicado en www.emprendecote.online

## Cómo cambiar el menú

El menú de la portada, Herramientas, Materiales, Expotécnica y la página de error sale de un solo archivo, `_data/menu.yml`.

Para agregar una sección, abra ese archivo y copie un bloque como este al final de la lista.

```yaml
- titulo: Nombre que se ve en el menú
  enlace: /direccion-corta
```

El enlace va con / al inicio y sin .html, por ejemplo `/materiales`. Así la barra del navegador muestra la dirección corta.

Para quitar una sección, borre su bloque completo. Para cambiar el orden, mueva los bloques.

## Cómo cambiar el encabezado o el pie

- Los logos, el título y el menú están en `_includes/encabezado.html`
- La franja de abajo y el pie con el nombre y la fecha están en `_includes/pie.html`
- Los colores, tamaños y letras de esas piezas están en `css/sitio.css`

Lo que cambie ahí aparece en todas las páginas principales.

## Páginas que usan estas piezas

Las páginas principales empiezan con dos líneas de tres guiones. Esas líneas son necesarias para que GitHub arme la página, así que no las borre.

Las herramientas de la carpeta `herramientas/` tienen su propio diseño y no usan estas piezas.

## Uso sin internet

El archivo `sw.js` guarda el sitio en el dispositivo después de la primera visita, así las herramientas abren aunque no haya conexión. Las páginas siempre se piden primero a internet, por lo que los cambios publicados se ven de inmediato.

Si agrega una herramienta nueva, súmela a la lista `PAGINAS` dentro de `sw.js` y agregue al final de la herramienta, antes de `</body>`, el mismo bloque de código que tienen las demás con el comentario "Guarda el sitio en el dispositivo".

## Visitas

Las visitas se cuentan con GoatCounter y se ven en https://rmc1495.goatcounter.com

No usa cookies ni guarda datos personales. Si agrega una herramienta nueva, copie al final de ella, antes de `</body>`, la línea que empieza con `<script data-goatcounter` que tienen las demás.

## Galería de fotos

Cada año tiene su carpeta dentro de `galeria/`, por ejemplo `galeria/2026/`. Para subir fotos abra la carpeta del año en GitHub, toque **Add file** y luego **Upload files**, arrastre las fotos y toque **Commit changes**. No hay que cambiarles el nombre.

Unos minutos después GitHub las achica solo, las gira bien y les borra la ubicación GPS del celular. Eso lo hace `.github/workflows/fotos.yml` y se puede ver en la pestaña **Actions**.

Las fotos aparecen en la página Galería, ordenadas por año. Las instrucciones completas, incluso cómo agregar un año nuevo, están en `galeria/LEEME.txt`.
