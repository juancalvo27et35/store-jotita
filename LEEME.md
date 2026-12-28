# store.jotita · Proyecto local

1. Extraé el ZIP completo en una carpeta.
2. En Visual Studio Code, elegí **Archivo → Abrir área de trabajo desde archivo** y seleccioná `store-jotita.code-workspace`. También podés usar **Archivo → Abrir carpeta** y elegir la carpeta descomprimida.
3. Para ver la página, hacé doble clic en **Abrir tienda.html** desde el Explorador de Windows. Para editar las cantidades, abrí **Administrar stock.html** en el mismo perfil del navegador. Guardá el archivo de administración en privado.

## Vista previa en VS Code

Abrí `Abrir tienda.html` con Live Server. También podés abrir `index.html` desde localhost y se redirige al catálogo local. Si cambiaste el código fuente, volvé a generar los HTML antes de recargar la pestaña.

## Edición

- La estructura está en `index.html` y el diseño en `style.css`.
- La lógica del catálogo está en `catalog.js`, el carrito en `cart.js` y la administración en `admin.js`.
- Para actualizar ambos HTML después de editar los archivos fuente, corré `node portable.cjs` en la terminal de la carpeta con Node.js instalado. El proceso vuelve a generar ambos archivos HTML y reemplaza cualquier edición directa que les hayas hecho.
- Las cantidades que guardes desde el panel local quedan en el navegador. El ZIP incluye el inventario inicial. El modo de servidor local de `server.cjs` usa su propia copia de los datos.

Este proyecto está preparado para uso local. No compartas la carpeta completa como sitio público.

## Probar un nombre local en Windows

Hacé doble clic en **Probar dominio.cmd** y mantené abierta la ventana mientras usás la vista previa. Probá http://store-jotita.localhost:4188/ en Chrome o Edge. Para detenerla, cerrá la ventana del comando. El nombre solo funciona en este equipo y el servidor sirve únicamente el HTML del catálogo. El inventario de la vista previa se guarda por separado del archivo que abrís con doble clic, porque el navegador separa sus datos por dirección.
