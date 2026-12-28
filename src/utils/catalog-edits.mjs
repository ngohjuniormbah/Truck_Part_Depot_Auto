export function applyCatalogEdits(rows, edits) {
  const result = new Map(rows.map(row => [row.id, row]));
  for (const [id, entry] of Object.entries(edits)) {
    if (entry.record) result.set(id, entry.record);
    else result.delete(id);
  }
  return Array.from(result.values());
}

export function productForBuild(p) {
  return { ...p, oem_number: p.oemNumber ?? p.oem_number, year_range: p.yearRange ?? p.year_range,
    in_stock: p.inStock ?? p.in_stock, core_deposit: p.coreDeposit ?? p.core_deposit };
}
