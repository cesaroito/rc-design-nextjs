const pause = () => new Promise((resolve) => setTimeout(resolve));

// Divide a preparação do 3D em etapas curtas, para a página responder ao toque entre uma e outra.
export async function loadScene() {
  const { storyLayout } = await import("./layout");
  await pause();
  storyLayout();
  await pause();
  const scene = await import("./ParticleScene");
  await pause();
  return scene;
}
