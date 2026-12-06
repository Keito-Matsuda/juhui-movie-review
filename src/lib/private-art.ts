export async function privateArt(path?: string) {
  if (!path || !import.meta.env.DEV || import.meta.env.MODE !== 'drafts') return;
  const {resolve} = await import('node:path');
  const {workspace, exists, safePath} = await import('../../scripts/storage.ts');
  if (await exists(await safePath(resolve(workspace, 'images'), path))) {
    return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/private-art/${path}/`;
  }
}
