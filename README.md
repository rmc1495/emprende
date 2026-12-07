# emprende

Sitio de COTE EMPRENDE publicado en www.emprendecote.online

## Cómo cambiar el menú

El menú de la portada, Herramientas, Materiales, Expotécnica y la página de error sale de un solo archivo, `_data/menu.yml`.

Para agregar una sección, abra ese archivo y copie un bloque como este al final de la lista.

```yaml
- titulo: Nombre que se ve en el menú
  enlace: archivo.html
```

Para quitar una sección, borre su bloque completo. Para cambiar el orden, mueva los bloques.

## Cómo cambiar el encabezado o el pie

- Los logos, el título y el menú están en `_includes/encabezado.html`
- La franja de abajo y el pie con el nombre y la fecha están en `_includes/pie.html`

Lo que cambie ahí aparece en todas las páginas principales.

## Páginas que usan estas piezas

Las páginas principales empiezan con dos líneas de tres guiones. Esas líneas son necesarias para que GitHub arme la página, así que no las borre.

Las herramientas de la carpeta `herramientas/` tienen su propio diseño y no usan estas piezas.

## Fotos del carrusel

Las instrucciones están en `galeria/LEEME.txt`.
