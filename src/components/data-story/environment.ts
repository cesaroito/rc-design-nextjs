import { useSyncExternalStore } from "react";

let supported: boolean | undefined;

// O 3D é um complemento: não carrega com movimento reduzido, economia de dados ou sem WebGL2.
// Criar um contexto só para testar travaria a carga; falhas reais ficam com o SceneBoundary.
function canRender3d() {
  if (supported !== undefined) return supported;
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  supported = !reducedMotion && !connection?.saveData && typeof WebGL2RenderingContext !== "undefined";
  return supported;
}

const subscribe = () => () => {};

// Nulo no servidor e na hidratação, enquanto a resposta ainda não é conhecida.
export function useCanRender3d() {
  return useSyncExternalStore<boolean | null>(subscribe, canRender3d, () => null);
}
