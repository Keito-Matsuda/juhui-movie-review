import type { APIRoute, GetStaticPaths } from 'astro';

export const getStaticPaths = (async () => {
  if (!import.meta.env.DEV || import.meta.env.MODE !== 'drafts') return [];
  const {resolve, relative} = await import('node:path');
  const {workspace, listFiles} = await import('../../../scripts/storage.ts');
  const directory = resolve(workspace, 'images');
  return (await listFiles(directory)).filter(file => file.endsWith('.webp'))
    .map(file => ({params: {file: relative(directory, file)}}));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({params}) => {
  if (import.meta.env.DEV && import.meta.env.MODE === 'drafts' && params.file) {
    const {resolve} = await import('node:path');
    const {workspace, regularFile, readLimited} = await import('../../../scripts/storage.ts');
    const file = await regularFile(resolve(workspace, 'images'), params.file);
    return new Response(new Uint8Array(await readLimited(file, 30_000_000)), {
      headers: {'content-type': 'image/webp', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff'},
    });
  }
  return new Response(null, {status: 404});
};
