// A tiny in-memory stand-in for the Mongoose models, supporting exactly the calls the API code makes.
// It checks our logic and wiring. Real MongoDB behaviour is checked by `npm run smoke:problems`.
const same = (a, b) => String(a) === String(b);

function matches(doc, filter) {
  return Object.entries(filter).every(([k, cond]) => {
    const v = doc[k];
    if (cond && typeof cond === 'object' && !(cond instanceof Date) && !Array.isArray(cond)) {
      if ('$in' in cond) return cond.$in.some((x) => same(x, v));
      if ('$gte' in cond) return v >= cond.$gte;
      if ('$nin' in cond) return !cond.$nin.some((x) => same(x, v));
      if ('$regex' in cond) return new RegExp(cond.$regex).test(String(v ?? ''));
      throw new Error(`fake db: unsupported operator in ${JSON.stringify(cond)}`);
    }
    return same(cond, v);
  });
}

function project(doc, fields) {
  if (!fields) return { ...doc };
  const names = fields.split(/\s+/).filter(Boolean);
  const out = {};
  if (names.every((n) => n.startsWith('-'))) {
    const drop = new Set(names.map((n) => n.slice(1)));
    for (const [k, v] of Object.entries(doc)) if (!drop.has(k)) out[k] = v;
    out._id = doc._id;
    return out;
  }
  for (const n of names) if (n in doc) out[n] = doc[n];
  return out;
}

class Query {
  constructor(rows, filter) { this.rows = rows.filter((d) => matches(d, filter)); this.fields = ''; this.s = null; this.sk = 0; this.lim = Infinity; }
  select(f) { this.fields = f; return this; }
  sort(s) { this.s = s; return this; }
  skip(n) { this.sk = n; return this; }
  limit(n) { this.lim = n; return this; }
  lean() { return this; }
  then(res, rej) {
    try {
      let rows = [...this.rows];
      if (this.s) {
        const keys = Object.entries(this.s);
        rows.sort((a, b) => { for (const [k, d] of keys) { if (a[k] < b[k]) return -d; if (a[k] > b[k]) return d; } return 0; });
      }
      res(rows.slice(this.sk, this.sk + this.lim).map((d) => project(d, this.fields)));
    } catch (e) { rej(e); }
  }
}
class One extends Query { then(res, rej) { super.then((rows) => res(rows[0] ?? null), rej); } }

export function fakeModel(initial = []) {
  const rows = initial.map((d, i) => ({ _id: `id${i}`, ...d }));
  return {
    rows,
    reads: 0,
    writes: 0,
    find(f = {}) { this.reads++; return new Query(rows, f); },
    findOne(f = {}) { this.reads++; return new One(rows, f); },
    async countDocuments(f = {}) { this.reads++; return rows.filter((d) => matches(d, f)).length; },
    async updateOne(filter, update, opts = {}) {
      this.writes++;
      let doc = rows.find((d) => matches(d, filter));
      const created = !doc;
      if (created) { if (!opts.upsert) return; doc = { _id: `n${rows.length}`, ...filter }; rows.push(doc); }
      for (const [k, v] of Object.entries(update.$setOnInsert || {})) if (created && !(k in doc)) doc[k] = v;
      for (const [k, v] of Object.entries(update.$set || {})) doc[k] = v;
      for (const [k, v] of Object.entries(update.$inc || {})) doc[k] = (doc[k] || 0) + v;
      for (const [k, v] of Object.entries(update.$max || {})) if (!(k in doc) || v > doc[k]) doc[k] = v;
    },
    async bulkWrite(ops) {
      this.writes++;
      let upsertedCount = 0; let modifiedCount = 0;
      for (const { updateOne: { filter, update, upsert } } of ops) {
        const i = rows.findIndex((d) => matches(d, filter));
        if (i >= 0) { Object.assign(rows[i], update.$set); modifiedCount++; }
        else if (upsert) { rows.push({ _id: `n${rows.length}`, ...update.$set }); upsertedCount++; }
      }
      return { upsertedCount, modifiedCount, matchedCount: modifiedCount };
    },
    async create(doc) {
      this.writes++;
      const row = { _id: `c${rows.length}_${Math.random().toString(36).slice(2, 7)}`, ...doc };
      rows.push(row);
      return { ...row, toObject: () => ({ ...row }) };
    },
    async createIndexes() {},
    async deleteMany(f) { for (let i = rows.length - 1; i >= 0; i--) if (matches(rows[i], f)) rows.splice(i, 1); },
  };
}
