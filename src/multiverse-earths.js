const mainEarth = 'Tierra-616';

const laneEarths = new Map([
  // The Handbook Appendix catalogs the Raimi and Webb realities by film series.
  ['raimi', 'Tierra-96283'],
  ['webb', 'Tierra-120703'],
  ['mcu-spider', mainEarth],
  ['avengers', mainEarth],
  ['mcu-iron', mainEarth],
  ['mcu-cap', mainEarth],
  ['mcu-asgard', mainEarth],
  ['mcu-guardians', mainEarth],
  ['mcu-quantum', mainEarth],
  ['mcu-marvels', mainEarth],
  ['mcu-wakanda', mainEarth],
  ['mcu-magic', 'Tierra-616 y otras'],
  ['mcu-world', mainEarth],
  ['mcu-wanda', mainEarth],
  ['mcu-street', mainEarth],
  ['mcu-loki', 'AVT · Fuera del tiempo'],
  ['mcu-variants', 'Varias Tierras'],
  ['fantastic-four-828', 'Tierra-828'],
  ['doomsday', 'Varias Tierras'],
  ['xmen-original', 'Tierra-10005'],
  ['xmen-revised', 'Rama reescrita de Fox'],
  // Logan's Appendix number differs from his role in Wade's world in Deadpool & Wolverine.
  ['logan', 'Futuro de Fox'],
  ['deadpool', 'Tierra-10005 y variantes'],
  ['fantastic-four-fox', 'Tierra-121698'],
  ['blade', 'Tierra-26320'],
  ['daredevil', 'Tierra-701306'],
  ['more-films', 'Varias continuidades']
]);

export function getLaneEarth(id) {
  return laneEarths.get(id);
}
