# Tu primer diario de cine

1. Crea una cuenta de GitHub e inicia sesión en GitHub Desktop. En la plantilla pulsa **Use this template**, crea tu repositorio y clónalo a tu Mac.
2. Abre la carpeta local en **Codex para escritorio** o en el **modo Code de Claude Desktop**. Pide «Configura mi diario y muéstrame una vista previa» y abre la dirección que te indique. Revisa y completa los avisos de inicio de sesión, instalación y permisos de macOS.
3. Prueba «Cambia el nombre del sitio», «Pon un fondo beige» o «Añade este texto a mi perfil». En Claude Code, si aparecen las habilidades, puedes usar `/setup` o `/preview`. [Guía de Codex](https://learn.chatgpt.com/docs/app) · [Guía de Claude Code](https://code.claude.com/docs/en/desktop)

## Gestiona tus reseñas

Da el título y tu reseña al asistente y pide que la guarde como borrador. Para editarla o borrarla, indica la película y el cambio. Comprueba los archivos afectados y cómo recuperarlos antes de autorizar el borrado. Adjunta la foto o guárdala en `workspace/temporary/` con Finder e indica su nombre. Pide una traducción o una vista previa en el idioma que prefieras y abre la dirección local.

## Importa desde Notion

Conecta el servidor MCP oficial de Notion e inicia sesión tú. Comparte el enlace exacto y pide importar primero cinco reseñas. Revisa los borradores antes de continuar. Si falla la conexión, exporta como **Markdown & CSV** y guarda el ZIP o la carpeta en `workspace/imports/`. [Guía de importación](../NOTION_IMPORT.md)

## Publica y restaura

En tu repositorio, abre **Settings → Pages** y elige **GitHub Actions**. Pide que el asistente te muestre qué se publicará. Comprueba los archivos y el destino, autoriza el envío y visita la dirección pública. Repite el proceso para actualizar el sitio. Si algo falla, comparte el mensaje de error. Puedes pedir que se deshaga un cambio concreto. Haz una copia de `workspace/` antes de cambiar de Mac. [Guía de publicación](../DEPLOYMENT.md) · [Operaciones y recuperación](../OPERATIONS.md)
