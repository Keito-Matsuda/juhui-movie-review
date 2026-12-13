# Tu primer diario de cine

1. Inicia sesión en GitHub y en GitHub Desktop con tu cuenta. Si ya tienes tu repositorio, ábrelo en GitHub. Si te dieron una plantilla, pulsa **Use this template → Create a new repository** y elige tu cuenta como propietaria. En tu repositorio, pulsa **Code → Open with GitHub Desktop** y clónalo a tu Mac.
2. Abre la carpeta local en **Codex para escritorio** o en el **modo Code de Claude Desktop**. Pide «Configura mi diario y muéstrame una vista previa» y abre la dirección que te indique. Revisa y completa los avisos de inicio de sesión, instalación y permisos de macOS.
3. Prueba «Cambia el nombre del sitio» o «Pon un fondo beige». En Claude Code, si aparecen las habilidades, puedes usar `/setup` o `/preview`. [Guía de Codex](https://learn.chatgpt.com/docs/app) · [Guía de Claude Code](https://code.claude.com/docs/en/desktop)

## Gestiona tus reseñas

Para ver un ejemplo, pide «Abre la reseña de Titanic en la vista previa privada en español». Después, da al asistente el título de la película, tus impresiones y tu puntuación de 0 a 5 estrellas, en pasos de media estrella. Puedes omitir la puntuación. Revisa el texto en el chat antes de aprobarlo y comprueba el borrador y sus traducciones en la vista previa privada.

Para editar o borrar una reseña, indica la película y el cambio. Comprueba los archivos afectados y cómo recuperarlos antes de autorizar el borrado. Para añadir el cartel, comparte la página de donde procede o adjunta el archivo. Si el asistente no puede leer el archivo adjunto, guárdalo en `workspace/temporary/` con Finder e indica su nombre. [Guía de imágenes](../IMAGE_MANAGEMENT.md)

## Importa desde Notion

Conecta el servidor MCP oficial de Notion e inicia sesión tú. Comparte el enlace exacto y pide importar primero cinco reseñas. Revisa los borradores antes de continuar. Si falla la conexión, exporta como **Markdown & CSV** y guarda el ZIP o la carpeta en `workspace/imports/`. [Guía de importación](../NOTION_IMPORT.md)

## Publica y restaura

En tu repositorio, abre **Settings → Pages** y elige **GitHub Actions**. Pide que el asistente te muestre qué se publicará. Comprueba los archivos y el destino, autoriza el envío y visita la dirección pública. Repite el proceso para actualizar el sitio. Si algo falla, comparte el mensaje de error. Puedes pedir que se deshaga un cambio concreto. Haz una copia de `workspace/` antes de cambiar de Mac. [Guía de publicación](../DEPLOYMENT.md) · [Operaciones y recuperación](../OPERATIONS.md)
