const marvelTimeline = 'https://www.marvel.com/articles/movies/mcu-timeline-order-disney-plus';
const officialBook = 'https://dk.com/en-us/products/9780744081671-marvel-studios-the-marvel-cinematic-universe-an-official-timeline';

// Fractions order events within a calendar year. They do not encode dates or months.
const mcuAnchors = {
  'first-avenger': [1943.5, '1943–1945'],
  'captain-marvel': [1995.5],
  'iron-man': [2010.45],
  'iron-man-2': [2011.25],
  'incredible-hulk': [2011.46],
  thor: [2011.63],
  avengers: [2012.42],
  'dark-world': [2013.42],
  'iron-man-3': [2013.89, 'Navidad de 2013'],
  'winter-soldier': [2014.23],
  guardians: [2014.27],
  'guardians-2': [2014.76],
  daredevil: [2014.83, 'Desde 2014 (aprox.)'],
  'age-of-ultron': [2015.34],
  'ant-man': [2015.58],
  'civil-war': [2016.16],
  'black-widow': [2016.29, '2016 · tras Civil War'],
  'black-panther': [2016.41],
  homecoming: [2016.69],
  'the-punisher': [2016.86, '2016–2018 (aprox.)'],
  'doctor-strange': [2016.88, '2016–2017'],
  ragnarok: [2017.84],
  'ant-man-wasp': [2018.43],
  'infinity-war': [2018.64],
  endgame: [2023.39, '2023 · viaje a otras épocas'],
  wandavision: [2023.84, '2023 · tras Endgame'],
  'shang-chi': [2024.08],
  'falcon-winter-soldier': [2024.25],
  'far-from-home': [2024.36],
  eternals: [2024.5, '2024 · trama actual'],
  'no-way-home': [2024.67],
  'multiverse-madness': [2024.79, 'Finales de 2024 (aprox.)'],
  hawkeye: [2024.95, 'Navidad de 2024'],
  'wakanda-forever': [2025.18, '2025 (aprox.)'],
  echo: [2025.48, '2025 (aprox.)'],
  'she-hulk': [2025.62, '2025 (aprox.)'],
  'ms-marvel': [2025.74, '2025 (aprox.)'],
  'love-thunder': [2025.82, '2025 (aprox.)'],
  ironheart: [2025.90, '2025 · tras Wakanda Forever'],
  quantumania: [2026.12, '2026 (aprox.)'],
  'guardians-3': [2026.28, '2026 (aprox.)'],
  'secret-invasion': [2026.46, '2026 (aprox.)'],
  'the-marvels': [2026.68, '2026 · tras Ms. Marvel'],
  'agatha-all-along': [2026.85, '2026 · tras WandaVision'],
  'daredevil-born-again': [2027.16, '2026–2027 (aprox.)'],
  'brave-new-world': [2027.39, '2027 (aprox.)'],
  thunderbolts: [2027.76, '2027 (aprox.)'],
  visionquest: [2028.19, 'Tras Agatha · 2027–2028 aprox.'],
  'brand-new-day': [2028.67, '2028 · cuatro años después']
};

const alternateAnchors = {
  'x-men-first-class': [1962.51, '1962'],
  'fantastic-four-first-steps': [1964.5, 'Años 60 · Tierra-828'],
  'days-of-future-past': [1973.55, '1973 y futuro de 2023'],
  'wolverine-origins': [1979.5, 'Principalmente 1979'],
  'x-men-apocalypse': [1983.52, '1983 · línea alterada'],
  'captain-america-1990': [1993.55, 'Años 90 · tras la guerra'],
  'dark-phoenix': [1992.5, '1992 · línea alterada'],
  'x-men': [2001.45, 'Principios de los 2000'],
  x2: [2003.45, 'Tras X-Men · aprox. 2003'],
  'x-men-last-stand': [2006.45, 'Tras X2 · aprox. 2006'],
  'the-wolverine': [2013.42, 'Tras La batalla final'],
  'madame-web': [2003.5, '2003'],
  'deadpool-wolverine': [2024.46, '2024 · Tierra-10005 y AVT'],
  logan: [2029.5, '2029 · futuro alternativo'],
  'spider-man-2002': [2002.45, 'Principios de los 2000'],
  'spider-man-2': [2004.45, 'Tras Spider-Man · aprox. 2004'],
  'spider-man-3': [2006.51, 'Tras Spider-Man 2 · aprox. 2006'],
  'amazing-spider-man': [2012.55, 'Aprox. 2012'],
  'amazing-spider-man-2': [2014.49, 'Tras The Amazing Spider-Man'],
  'into-spider-verse': [2018.5, 'Aprox. 2018 · Tierra de Miles'],
  'across-spider-verse': [2019.6, 'Tras Un nuevo universo'],
  venom: [2018.58, 'Aprox. 2018'],
  'venom-carnage': [2020.58, 'Tras Venom · aprox. 2020'],
  'venom-last-dance': [2024.86, 'Tras el cruce con el MCU'],
  'ghost-rider-spirit': [2011.54, 'Tras Ghost Rider']
};

// Undated settings have dedicated columns beyond the calendar, with no year encoded.
const specialAnchors = {
  'new-mutants': ['unplaced', 'Época sin precisar'],
  'loki-s1': ['timeless', 'AVT · fuera del calendario'],
  'loki-s2': ['timeless', 'AVT · tras la temporada 1'],
  'what-if': ['alternate', 'Varias épocas y realidades'],
  'avengers-doomsday': ['announced', 'Fecha narrativa por confirmar']
};

const yearWidths = {
  2010: 175, 2013: 190, 2014: 252, 2015: 180, 2016: 285, 2017: 158, 2018: 205,
  2019: 140, 2020: 94, 2021: 94, 2022: 94, 2023: 198, 2024: 386,
  2025: 338, 2026: 290, 2027: 335, 2028: 240, 2029: 172
};

export function storyDate(movie) {
  const id = movie.id;
  const special = specialAnchors[id];
  if (special) return { timeKind: special[0], timeLabel: special[1], timeSource: movie.source };
  if (movie.chronologyGroup === 'outside-time') return { timeKind: 'timeless', timeLabel: movie.era || 'Fuera del calendario', timeSource: movie.source };
  if (movie.chronologyGroup === 'alternate') return { timeKind: 'alternate', timeLabel: movie.era || 'Realidades alternativas', timeSource: movie.source };

  const anchor = mcuAnchors[id] || alternateAnchors[id];
  if (!anchor && !Number.isFinite(movie.chronology)) {
    return { timeKind: 'unplaced', timeLabel: 'Época sin precisar' };
  }
  const order = anchor?.[0] ?? (Number.isInteger(movie.chronology) ? movie.chronology + 0.5 : movie.chronology);
  const year = Math.floor(order);
  const approximate = movie.universe !== 'mcu' || /aprox\./.test(anchor?.[1] || '');
  return {
    timeYear: year,
    order,
    timeKind: approximate ? 'approximate' : 'dated',
    timeLabel: anchor?.[1] || (approximate ? 'Aprox. ' : '') + year,
    timeSource: mcuAnchors[id] ? (year < 2025 ? officialBook : marvelTimeline) : movie.source
  };
}

const specialZones = [
  { kind: 'unplaced', label: 'Época sin precisar', width: 186 },
  { kind: 'timeless', label: 'AVT · Fuera del calendario', width: 390 },
  { kind: 'alternate', label: 'Realidades alternativas', width: 215 },
  { kind: 'announced', label: 'Fecha por confirmar', width: 220 }
];

export function createNarrativeAxis(entries) {
  const chronological = new Map(entries.map(entry => [entry.id, storyDate(entry)]));
  const yearsWithStories = new Set([...chronological.values()].map(date => date.timeYear).filter(Number.isFinite));
  for (let year = 2000; year <= 2029; year++) yearsWithStories.add(year);
  const years = [...yearsWithStories].sort((a, b) => a - b);

  const ticks = [];
  const intervals = new Map();
  let x = 315;
  years.forEach((year, index) => {
    const duration = yearWidths[year] || (year >= 2000 ? 128 : 105);
    const label = String(year);
    const previous = years[index - 1];
    ticks.push({ x, label, kind: 'year', breakBefore: year - previous > 1 });
    intervals.set(year, { x, width: duration });
    x += duration;
  });

  const specialPositions = new Map();
  for (const { kind, label, width } of specialZones) {
    const titles = [...chronological.entries()].filter(([, date]) => date.timeKind === kind);
    if (!titles.length) continue;
    ticks.push({ x, label, kind });
    const zoneWidth = Math.max(width, titles.length * 128 + 48);
    titles.forEach(([id], index) => {
      specialPositions.set(id, x + zoneWidth / (titles.length + 1) * (index + 1));
    });
    x += zoneWidth;
  }

  function position(id) {
    const date = chronological.get(id);
    const interval = intervals.get(date.timeYear);
    return {
      timeLabel: date.timeLabel,
      timeKind: date.timeKind,
      timeSource: date.timeSource,
      timeYear: date.timeYear,
      x: Math.round(interval ? interval.x + (date.order - date.timeYear) * interval.width : specialPositions.get(id))
    };
  }

  const initialFocusX = Math.round(intervals.get(2015).x + 0.34 * intervals.get(2015).width);
  return { ticks, width: x + 30, initialX: initialFocusX - 426, initialFocusX, position };
}
