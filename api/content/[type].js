import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// server/data/** is bundled into this function via vercel.json `includeFiles`.
// Vercel runs functions with the project root as the working directory.
const dataDir = join(process.cwd(), 'server', 'data');

const TYPES = ['caseStudies', 'hero', 'projects', 'publications', 'recommendations'];

const CONTENT = Object.fromEntries(
  TYPES.map((type) => [type, JSON.parse(readFileSync(join(dataDir, `${type}.json`), 'utf8'))])
);

export default function handler(req, res) {
  const type = req.query.type;
  if (!Object.hasOwn(CONTENT, type)) {
    return res.status(400).json({ error: 'Unknown content type' });
  }
  res.status(200).json(CONTENT[type]);
}
