/** Whose name is on a barrel, read from a model's id: "littler", "mvg", … */
const IN_ID: Record<string, string> = {
  'Michael van Gerwen': 'mvg',
  'Raymond van Barneveld': 'rvb',
  'Dimitri Van den Bergh': 'dvdb',
  'Dirk van Duijvenbode': 'dvd',
};
export const carriesName = (modelId: string, pro: { id: string; name: string }) =>
  [IN_ID[pro.name], pro.id, pro.name.toLowerCase().split(' ').pop()].some(
    (x) => x && `-${modelId}-`.includes(`-${x}-`),
  );
