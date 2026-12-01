import { readFile, writeFile } from 'node:fs/promises';
const config=JSON.parse(await readFile('wrangler.jsonc','utf8'));
if(process.env.CF_WORKER_NAME) config.name=process.env.CF_WORKER_NAME;
if(process.env.CF_D1_DATABASE_ID) config.d1_databases[0].database_id=process.env.CF_D1_DATABASE_ID;
if(process.env.CF_D1_DATABASE_NAME) config.d1_databases[0].database_name=process.env.CF_D1_DATABASE_NAME;
if (!config.d1_databases[0].database_id) throw new Error('Set CF_D1_DATABASE_ID in Cloudflare Settings > Build > Build variables and secrets. Create the D1 database first.');
await writeFile('wrangler.jsonc',JSON.stringify(config,null,2)+'\n');
