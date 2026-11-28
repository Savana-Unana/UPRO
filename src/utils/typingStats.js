export function buildTypingStats(mates, isCompleted) {
  const counts = {};
  const emptyCounts = () => ({ all: 0, primary: 0, secondary: 0, para: 0, solo: 0, allDen: 0, primaryDen: 0, secondaryDen: 0, paraDen: 0, soloDen: 0 });

  mates.forEach(mate => {
    const types = [...new Set((mate.types || []).filter(Boolean))];
    const paras = [...new Set((mate.paraTypes || []).filter(Boolean))];
    const completed = isCompleted(mate);
    const count = (type, field) => {
      const entry = counts[type] ||= emptyCounts();
      entry[`${field}Den`] += 1;
      if (completed) entry[field] += 1;
    };

    types.forEach((type, index) => {
      count(type, 'all');
      if (index === 0) count(type, 'primary');
      if (index === 1) count(type, 'secondary');
      if (types.length === 1) count(type, 'solo');
    });
    paras.forEach(type => count(type, 'para'));
  });

  return Object.entries(counts).sort(([a, left], [b, right]) =>
    right.allDen - left.allDen || a.localeCompare(b)
  );
}

export function buildTypeComboStats(mates, typeNames) {
  const types = [...new Set((typeNames || []).map(type => String(type || '').trim()).filter(Boolean))];
  const typeRank = new Map(types.map((type, index) => [type, index]));
  const isMixedLucid = combo => combo.length > 1 && combo.includes('Lucid');
  const normalCounts = new Map();
  const paraCounts = new Map();

  const normalKey = combo => combo.join('\u0000');
  const orderTypes = combo => [...combo].sort((left, right) =>
    (typeRank.get(left) ?? Number.MAX_SAFE_INTEGER) - (typeRank.get(right) ?? Number.MAX_SAFE_INTEGER)
      || left.localeCompare(right)
  );

  types.forEach(type => {
    const key = normalKey([type]);
    normalCounts.set(key, 0);
    paraCounts.set(key, 0);
  });
  types.forEach((left, leftIndex) => {
    types.slice(leftIndex + 1).forEach(right => {
      const combo = [left, right];
      if (isMixedLucid(combo)) return;
      const key = normalKey(combo);
      normalCounts.set(key, 0);
      paraCounts.set(key, 0);
    });
  });

  mates.forEach(mate => {
    const rawMateTypes = [...new Set((mate.types || []).filter(type => typeRank.has(type)))];
    const mateTypes = orderTypes(rawMateTypes);
    const isPydromaglar = String(mate.__groupName || mate.name || '').trim() === 'Pydromaglar'
      || /(?:^|\s)Pydromaglar$/.test(String(mate.name || '').trim());
    if (isPydromaglar && rawMateTypes.length) {
      const primaryOptions = [...new Set([
        rawMateTypes[0],
        ...(mate.paraTypes || []).filter(type => typeRank.has(type))
      ])];
      primaryOptions.forEach(primary => {
        const combo = orderTypes([primary, ...rawMateTypes.slice(1)]);
        if (combo.length < 1 || combo.length > 2 || isMixedLucid(combo)) return;
        const key = normalKey(combo);
        normalCounts.set(key, (normalCounts.get(key) || 0) + 1);
      });
      return;
    }

    if (mateTypes.length >= 1 && mateTypes.length <= 2 && !isMixedLucid(mateTypes)) {
      const key = normalKey(mateTypes);
      normalCounts.set(key, (normalCounts.get(key) || 0) + 1);
    }

    const primary = rawMateTypes[0];
    if (!primary) return;
    [...new Set((mate.paraTypes || []).filter(type => typeRank.has(type)))].forEach(para => {
      const combo = orderTypes(primary === para ? [primary] : [primary, para]);
      if (isMixedLucid(combo)) return;
      const key = normalKey(combo);
      if (!paraCounts.has(key)) return;
      paraCounts.set(key, (paraCounts.get(key) || 0) + 1);
    });
  });

  const rows = Array.from(normalCounts, ([key, count]) => {
    const combo = key.split('\u0000');
    const paraCount = paraCounts.get(key) || 0;
    return { kind: 'combo', types: combo, label: combo.join(', '), count, paraCount, total: count + paraCount };
  });

  return rows.sort((left, right) =>
    right.total - left.total || left.label.localeCompare(right.label)
  );
}
