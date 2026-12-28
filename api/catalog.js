import { randomUUID } from 'node:crypto';
import { jwtVerify, SignJWT } from 'jose';
import { authenticated, sameSite } from '../server/order-auth.js';

const root = 'https://api.github.com/repos/ngohjuniormbah/Truck_Part_Depot_Auto';
const file = 'src/data/catalogEdits.json';
const authKey = () => new TextEncoder().encode(process.env.TRUCK_ADMIN_PASSWORD);
const groups = new Set(['products', 'gallery', 'reviews']);
const fields = {
  products: new Set('id name brand model yearRange engine category oemNumber sku price coreDeposit inStock stockCount description specs image images featured warranty'.split(' ')),
  gallery: new Set('id title truckBrand truckModel year imageUrl images caption installedParts'.split(' ')),
  reviews: new Set('id author avatar company truckModel rating date comment partPurchased verifiedPurchase reviewImage link linkText'.split(' ')),
};
const idPattern = /^[a-z0-9][a-z0-9_-]{0,99}$/i;
async function github(path, data, method = data ? 'POST' : 'GET', raw = false) {
  const r = await fetch(root + path, {method, headers: {
    Authorization: 'Bearer ' + process.env.CATALOG_GITHUB_TOKEN,
    Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
    'Content-Type': 'application/json',
  }, body: data ? JSON.stringify(data) : undefined, signal: AbortSignal.timeout(20000)});
  if (!r.ok) throw Object.assign(new Error('GitHub did not accept the request'), {status: r.status});
  return r.json();
}
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST' || !sameSite(req) || !await authenticated(req)) return res.status(403).end();
  if (!process.env.CATALOG_GITHUB_TOKEN) return res.status(503).json({error:'GitHub publishing is not configured on this deployment.'});
  try {
    const {action, group, id, record, expectedRevision, media = []} = req.body || {};
    if (action === 'stage') {
      const image = req.body.image;
      if (typeof image !== 'string' || image.length > 3000000 || !image.startsWith('data:image/jpeg;base64,/9j/')) return res.status(400).end();
      const {sha} = await github('/git/blobs', {content:image.split(',')[1], encoding:'base64'});
      const receipt = await new SignJWT({sha}).setProtectedHeader({alg:'HS256'}).setAudience('catalog-upload')
        .setIssuedAt().setExpirationTime('2h').sign(authKey());
      return res.json({url:'/catalog-photos/' + sha + '.jpg', receipt});
    }
    if (action !== 'publish' || !groups.has(group) || !idPattern.test(id) || ['constructor','prototype','__proto__'].includes(id)) return res.status(400).end();
    if (record !== null && (!record || record.id !== id || Object.keys(record).some(k => !fields[group].has(k)) || !(group === 'products' ? record.name : group === 'gallery' ? record.title : record.author)
        || JSON.stringify(record).length > 75000 || JSON.stringify(record).includes('data:image/'))) return res.status(400).end();
    if (!Array.isArray(media) || media.length > 100) return res.status(400).end();
    const files = [];
    for (const receipt of new Set(media)) {
      const {payload} = await jwtVerify(receipt, authKey(), {algorithms:['HS256'],audience:'catalog-upload'});
      if (!/^[0-9a-f]{40}$/.test(payload.sha)) return res.status(400).end();
      files.push({path:'public/catalog-photos/' + payload.sha + '.jpg',mode:'100644',type:'blob',sha:payload.sha});
    }
    const entry = {revision:randomUUID(),record};
    for (let attempt=0; attempt<2; attempt++) {
      const head = await github('/git/ref/heads/main');
      const base = head.object.sha;
      const [edits, parent] = await Promise.all([github('/contents/' + file + '?ref=' + base, null, 'GET', true),github('/git/commits/' + base)]);
      const previous = edits[group][id];
      if ((previous?.revision || null) !== expectedRevision) return res.status(409).json({error:'This record changed. Refresh the dashboard before editing again.'});
      edits[group][id] = entry;
      const tree = await github('/git/trees', {base_tree:parent.tree.sha,tree:[...files,{path:file,mode:'100644',type:'blob',content:JSON.stringify(edits,null,2)+'\n'}]});
      const commit = await github('/git/commits', {message:'Publish store ' + group + ' change for ' + id,tree:tree.sha,parents:[base]});
      try { await github('/git/refs/heads/main',{sha:commit.sha,force:false},'PATCH'); }
      catch (error) { if (attempt === 0 && [409,422].includes(error.status)) continue; throw error; }
      return res.json(entry);
    }
  } catch { return res.status(502).json({error:'Could not confirm the GitHub save. Refresh and try again.'}); }
}
