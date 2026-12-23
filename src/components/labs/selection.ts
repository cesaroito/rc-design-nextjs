// Até dois estados comparados. Cada um mantém o lugar, e portanto a cor, enquanto estiver selecionado.
export type Selection = [number | null, number | null];

export const selectionColors = ["--data-outreach", "--data-transport"] as const;

export function toggleState([first, second]: Selection, state: number): Selection {
  if (first === state) return [null, second];
  if (second === state) return [first, null];
  return first === null ? [state, second] : [first, state];
}
