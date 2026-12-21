# Matemática con Martina

Página de clases particulares presenciales, de 5° básico a 4° medio, para Martina Gutiérrez, estudiante de Pedagogía en Matemática en la USACH. Usa solo HTML, CSS y JavaScript y funciona con Live Server y GitHub Pages, **sin Firebase ni servidor propio**.

Los visitantes consultan horarios, valores y zona y contactan por WhatsApp. La página no hace reservas ni recibe pagos.

## Crear el acceso de Martina

1. Abre esta carpeta en Visual Studio Code.
2. En **Extensiones**, instala **Live Server**, de Ritwick Dey.
3. Haz clic derecho en `admin.html` y selecciona **Open with Live Server**.
4. La primera vez aparecerá **Crea tu acceso**. Escribe el correo de Martina como usuario y elige una contraseña de al menos 8 caracteres. Confírmala y pulsa **Crear mi acceso**.
5. Ya puedes usar el panel. Las próximas veces entrarás con ese correo y esa contraseña en el mismo navegador.

El correo funciona como nombre de usuario: no se envían mensajes ni se verifica que seas su propietario. No necesitas compartir la contraseña en un chat ni escribirla en el código. El panel conserva un verificador de contraseña, no la contraseña escrita.

**Este acceso solo funciona en ese navegador y esa dirección.** Cambiar entre `localhost` y `127.0.0.1`, cambiar el puerto, usar otro navegador o abrir GitHub Pages cuenta como un lugar distinto. En cada uno tendrás su propio acceso local. Usa siempre la misma dirección para conservar tu borrador.

Abre `index.html` mediante Live Server para ver la página pública. Los archivos necesitan una dirección `http://` o `https://`; no funcionan correctamente con doble clic mediante `file://`. No necesitas instalar Node.js ni ejecutar `npm`.

## Guardar y publicar son pasos distintos

- **Guardar en este navegador:** conserva los cambios en ese dispositivo. Si abres la página pública en el mismo navegador verás esa copia con un aviso de vista previa.
- **Descargar para publicar:** genera `content.json` con la información pública. Para compartir los cambios con todos, reemplaza `data/content.json` en el repositorio y súbelo a GitHub Pages.

**Guardar en el panel no actualiza automáticamente el sitio de los visitantes.** El navegador no puede modificar los archivos del repositorio por sí solo. El correo y la contraseña locales no dan acceso a GitHub.

El formulario de acceso es una comodidad local, **no una protección de seguridad para un panel público**. Cada visitante podría crear su propio acceso o eludir la comprobación en su navegador; eso no modifica la web publicada ni el repositorio de Martina. Quien tenga acceso al equipo y sus herramientas puede alterar los datos locales. El permiso para publicar lo controla la cuenta de GitHub. No guardes información privada de alumnos en el editor.

## Editar el contenido

El panel permite cambiar:

- **Sobre mí:** nombre, subtítulo, presentación y foto.
- **Niveles y temas:** tarjetas con cursos y temas; un tema por línea.
- **Mis horarios:** bloques por día y sus horas. Se rechazan horas invertidas o bloques superpuestos.
- **Precios:** clases y packs en pesos chilenos, sin puntos ni signo $. Por ejemplo, `15000` se muestra como `$15.000`.
- **Testimonios:** nombre o iniciales, curso y comentario. Usa opiniones reales con autorización.
- **Preguntas frecuentes:** preguntas y respuestas desplegables.
- **Zona y contacto:** comuna, WhatsApp, mensaje prellenado, Instagram, correo público y otra red.

Todas las secciones se guardan juntas. Puedes eliminar todos los elementos de una sección. Los horarios son semanales, en hora de Chile continental, y se confirman conversando por WhatsApp.

Para WhatsApp, escribe el número real con código de país: `56`, luego `9` y los 8 dígitos. Se aceptan `+` y espacios. El número `+56 9 1234 5678` es solo un ejemplo de formato. El contacto parte vacío para no escribir a una persona ajena. Las redes vacías no aparecen. El correo público de contacto es independiente del usado para entrar.

## Publicar los cambios

1. Revisa el panel y pulsa **Guardar en este navegador**.
2. Pulsa **Descargar para publicar**. El navegador descargará `content.json` o preguntará dónde guardarlo. En un celular puede quedar en **Descargas / Archivos**.
3. Si el sistema lo llama `content (1).json`, renómbralo a **`content.json`**.
4. Cópialo a la carpeta **`data`** del proyecto y reemplaza `data/content.json`.
5. Sube ese archivo actualizado a GitHub y confirma el cambio mediante un commit. Si usas GitHub Desktop, confirma el cambio y pulsa **Push origin**.
6. Espera a que GitHub Pages publique la actualización.
7. Comprueba la página desde otro navegador o una ventana privada para ver lo que reciben los visitantes. El navegador donde editaste conserva su copia local.

También puedes actualizarlo directamente en GitHub: abre la carpeta `data`, elige **Add file → Upload files**, sube `content.json` y confirma en la rama publicada. Comprueba que quede dentro de `data`, no en la raíz.

El archivo descargado incluye solo la información pública. **No incluye el correo de acceso, el verificador de contraseña ni la sesión.** El correo de contacto sí se incluye si lo completaste.

**Importar contenido** permite cargar un `content.json` de respaldo. Revisa los datos y guárdalos en ese navegador; importar no publica nada.

## Publicar por primera vez en GitHub Pages

1. Crea un repositorio público en [GitHub](https://github.com/) o utiliza este repositorio.
2. Sube los archivos respetando las carpetas. `index.html` y `admin.html` deben quedar en la raíz. Incluye `data`, `css`, `js`, `img` y `.nojekyll`.
3. Abre **Settings → Pages**.
4. En **Build and deployment → Source** elige **Deploy from a branch**.
5. Selecciona tu rama, por ejemplo **main**, y **`/(root)`**. Pulsa **Save**.
6. Cuando termine, GitHub mostrará una dirección como `https://TU_USUARIO.github.io/NOMBRE_REPOSITORIO/`.
7. El panel estará en esa dirección terminada en **`admin.html`**. Crea allí el acceso local si aún no lo has hecho en ese navegador y dominio.

Usa rutas relativas para funcionar dentro de la carpeta del repositorio. Conserva las carpetas y las mayúsculas. [Instrucciones oficiales de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Cambiar la foto

- **Archivo local:** reemplaza `img/martina.jpg` por la foto real manteniendo nombre y extensión. En el panel conserva `./img/martina.jpg`. Sube el archivo actualizado a GitHub.
- **URL:** pega una URL completa `https://...` que apunte directamente a una imagen pública. Después guarda, exporta y publica el contenido. Una página de Instagram o una vista privada de Drive no suele ser una imagen directa.

Se incluye una ilustración original de reemplazo, no una fotografía real. Una foto cuadrada o vertical de alrededor de 800 píxeles de ancho funciona bien. Si sigue apareciendo la anterior, recarga con `Ctrl + F5`.

## Si olvido la contraseña o cambio de equipo

No hay recuperación por correo porque no existe un servidor de cuentas. El acceso solo se guarda en el navegador; no hay una cuenta central.

- En otro navegador o dispositivo puedes crear un acceso local nuevo. Se cargará la página publicada desde `data/content.json`; puedes importar un respaldo para continuar un borrador.
- Si olvidaste la contraseña, conserva cualquier `content.json` descargado. Puedes borrar los datos de ese sitio desde la configuración del navegador y crear el acceso otra vez. **También perderás el borrador local**, pero no se borrará la página publicada en GitHub.
- Usa una contraseña exclusiva para este panel y conserva una copia descargada del contenido cuando termines de editar.

## Carpetas

```text
MartinaGutierrez/
├── index.html                  # Página pública
├── admin.html                  # Acceso local y editor
├── css/
│   ├── styles.css
│   └── admin.css
├── js/
│   ├── app.js                  # Contenido e interacciones públicas
│   ├── admin.js                # Acceso y edición
│   ├── data.js                 # Ejemplos y validación
│   └── local-service.js        # Acceso local, borrador y exportación
├── data/
│   └── content.json            # Contenido publicado para los visitantes
├── img/
│   ├── martina.jpg             # Reemplazar por la foto de Martina
│   ├── martina-placeholder.svg
│   └── favicon.svg
├── .nojekyll
└── README.md
```

## Comprobar antes de compartir

- Cambia la zona, los precios y los horarios de ejemplo por los reales.
- Reemplaza o elimina los testimonios de ejemplo.
- Comprueba WhatsApp y sus datos. El botón abre el mensaje, no lo envía automáticamente.
- Revisa el menú, los horarios y las preguntas desde un celular.
- Descarga y publica `data/content.json`, luego comprueba la página desde otro navegador.
- Cierra sesión al terminar. La sesión usa la pestaña del navegador; no almacenes información confidencial.

## Problemas frecuentes

| Lo que ves | Qué hacer |
| --- | --- |
| Pide crear el acceso otra vez | Usa el mismo navegador, dominio y puerto. Un navegador privado no conserva los datos al cerrarlo. |
| No permite crear el acceso o guardar | Abre con Live Server o HTTPS y permite guardar datos del sitio. Revisa si el almacenamiento está lleno o bloqueado. |
| Olvidé la contraseña | Consulta la sección anterior. No se envían correos de recuperación. |
| Mis cambios solo se ven en mi equipo | Descarga el contenido y reemplaza `data/content.json` en GitHub. |
| Importar muestra un error | Elige un `content.json` exportado por este panel. Comprueba que no sea una descarga incompleta. |
| Sigue mostrando ejemplos | Revisa que hayas publicado el archivo actualizado en `data/content.json`. |
| No se ve la foto | Revisa nombre, mayúsculas y ruta, o que la URL sea una imagen pública. |
| Recursos con error 404 en GitHub Pages | Conserva carpetas y rutas relativas; revisa la publicación en **Actions**. |

Las fuentes de Google necesitan internet y tienen alternativas del sistema. El contenido, el acceso local y el editor no cargan Firebase ni otra biblioteca externa. No se publicó la web ni se modificó tu cuenta de GitHub automáticamente.
