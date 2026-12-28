import snapshot from '../data/catalogEdits.json';
import { applyCatalogEdits } from '../utils/catalog-edits.mjs';

type Group = keyof typeof snapshot;
type Entry = { revision: string; record: any };
const edits: Record<Group, Record<string, Entry>> = structuredClone(snapshot);
export function withEdits<T extends {id:string}>(group: Group, rows: T[]): T[] {
  return applyCatalogEdits(rows, edits[group]);
}
async function post(data: object) {
  const response = await fetch('/api/catalog',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  if (!response.ok) throw new Error((await response.json().catch(()=>({}))).error || 'Could not publish this change.');
  return response.json();
}

export async function publishRecord<T extends {id:string}>(group: Group, id: string, value: T | null): Promise<T> {
  const record = value && structuredClone(value);
  const staged = new Map<string, {url:string;receipt:string}>();
  async function photo(url: string) {
    if (!url?.startsWith('data:')) return url;
    if (!staged.has(url)) staged.set(url, await post({action:'stage',image:url}));
    return staged.get(url)!.url;
  }
  if (record) {
    const r = record as Record<string, any>;
    for (const field of ['image','imageUrl','avatar','reviewImage']) if (r[field]) r[field] = await photo(r[field]);
    if (Array.isArray(r.images)) {
      const urls = [];
      for (const url of r.images) urls.push(await photo(url));
      r.images = urls;
    }
  }
  const entry = await post({action:'publish',group,id,record,expectedRevision:edits[group][id]?.revision || null,
    media:Array.from(staged.values(),item=>item.receipt)});
  edits[group][id] = entry;
  return entry.record;
}
