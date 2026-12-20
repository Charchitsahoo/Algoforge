// Idempotent seeding. One read of (slug, contentHash) per collection, then one bulkWrite containing only
// problems that are new or changed. Running it twice writes nothing the second time.
export async function seedProblems({ Problem, ProblemTests }, data, { dryRun = false, prune = false } = {}) {
  const result = { problems: {}, tests: {}, pruned: 0 };

  async function syncCollection(Model, docs, label) {
    const existing = await Model.find({}).select('slug contentHash').lean();
    const known = new Map(existing.map((d) => [d.slug, d.contentHash]));
    const ops = [];
    const stats = { inserted: 0, updated: 0, unchanged: 0 };
    for (const doc of docs) {
      if (!known.has(doc.slug)) stats.inserted++;
      else if (known.get(doc.slug) !== doc.contentHash) stats.updated++;
      else { stats.unchanged++; continue; }
      ops.push({ updateOne: { filter: { slug: doc.slug }, update: { $set: doc }, upsert: true } });
    }
    if (ops.length && !dryRun) await Model.bulkWrite(ops, { ordered: false });
    const stale = [...known.keys()].filter((s) => !docs.some((d) => d.slug === s));
    stats.stale = stale.length;
    if (prune && stale.length && !dryRun) {
      await Model.deleteMany({ slug: { $in: stale } });
      result.pruned += stale.length;
    }
    result[label] = stats;
  }

  await syncCollection(Problem, data.problems, 'problems');
  await syncCollection(ProblemTests, data.tests, 'tests');
  return result;
}

export async function ensureIndexes(models) {
  for (const m of models) await m.createIndexes(); // no-op for indexes that already exist
}
