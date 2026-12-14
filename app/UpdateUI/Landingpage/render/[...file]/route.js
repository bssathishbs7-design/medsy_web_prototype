import fs from 'fs';
import path from 'path';

const exportDir = path.join(process.cwd(), 'app', 'UpdateUI', 'Landingpage', 'export');

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function resolveExportPath(parts) {
  const requested = path.resolve(exportDir, ...parts);
  if (requested !== exportDir && !requested.startsWith(exportDir + path.sep)) {
    return null;
  }
  return requested;
}

export async function GET(_request, context) {
  const params = await context.params;
  const filePath = resolveExportPath(params.file || []);

  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return new Response('Not found', { status: 404 });
  }

  const body = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();

  return new Response(body, {
    headers: {
      'Content-Type': contentTypes[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-store' : 'public, max-age=31536000, immutable',
    },
  });
}
