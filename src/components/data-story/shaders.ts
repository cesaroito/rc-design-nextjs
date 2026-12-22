export const vertexShader = /* glsl */ `
  uniform float uStage;
  uniform float uTime;
  uniform float uFilterMix;
  uniform float uPointScale;
  uniform float uDistance;
  uniform float uPointerForce;
  uniform float uCount;
  uniform vec2 uPointer;
  uniform vec3 uGroupColors[4];
  uniform vec3 uFarColor;
  uniform vec3 uNearColor;
  uniform vec3 uSparkColor;

  attribute vec3 aLinkStart;
  attribute vec3 aLinkEnd;
  attribute vec3 aChart;
  attribute vec3 aChartFrom;
  attribute float aVisible;
  attribute float aVisibleFrom;
  attribute float aSeed;
  attribute float aGroup;

  varying vec3 vColor;
  varying float vOpacity;

  // Cada ponto parte em um momento diferente, para a transição correr como uma onda.
  float stagger(float progress) {
    return smoothstep(aSeed * 0.4, aSeed * 0.4 + 0.6, progress);
  }

  vec3 scattered() {
    vec3 drift = vec3(
      sin(uTime * 0.21 + aSeed * 40.0),
      cos(uTime * 0.17 + aSeed * 57.0),
      sin(uTime * 0.13 + aSeed * 73.0)
    );
    vec3 point = position + drift * 0.18;
    vec2 away = point.xy - uPointer;
    float force = exp(-dot(away, away) * 0.9);
    point.xy += normalize(away + 0.001) * force * 0.9 * uPointerForce;
    return point;
  }

  float random(float salt) {
    return fract(sin(aSeed * 78.233 + salt * 12.9898) * 43758.5453);
  }

  // Automação: entra misturado, passa pela conferência e sai em filas. As exceções descem para revisão.
  const float FLOW_CHECK = 0.42;

  float flowProgress() {
    return fract(random(1.0) + uTime * 0.045);
  }

  float flowDetour(float progress) {
    float isException = step(0.84, random(2.0));
    return isException * smoothstep(FLOW_CHECK, 0.56, progress) * (1.0 - smoothstep(0.76, 0.9, progress));
  }

  vec3 flowing(float progress) {
    float angle = random(3.0) * 6.2832 + uTime * 0.2;
    vec2 mixed = vec2(cos(angle), sin(angle)) * sqrt(random(4.0)) * 1.35;
    vec2 lane = (floor(vec2(random(5.0) * 5.0, random(6.0) * 3.0)) - vec2(2.0, 1.0)) * 0.26;
    vec2 section = mix(mixed, lane, smoothstep(0.16, FLOW_CHECK, progress));
    float gate = (progress - FLOW_CHECK) / 0.05;
    section *= 1.0 - 0.7 * exp(-gate * gate);
    section.x -= flowDetour(progress) * 2.0;
    return vec3(mix(-4.3, 4.3, progress), section);
  }

  // Cases: uma superfície calma, que serve de fundo para o conteúdo.
  vec3 surface(float index) {
    vec2 cell = vec2(mod(index, 134.0) - 67.0, floor(index / 134.0) - 43.0) * 0.17;
    float wave = sin(cell.x * 0.7 + uTime * 0.4) * 0.26 + sin(cell.y * 0.9 + uTime * 0.3) * 0.3;
    return vec3(cell.x, wave - 2.6, cell.y);
  }

  // Contato: tudo converge para uma esfera, com parte dos pontos ainda chegando.
  vec3 converged(float index) {
    float height = 1.0 - 2.0 * (index + 0.5) / uCount;
    float arriving = step(0.72, random(7.0));
    float progress = fract(random(8.0) + uTime * 0.07);
    float radius = mix(1.5, mix(5.0, 1.5, progress), arriving);
    float angle = index * 2.39996 + uTime * 0.12 + arriving * (1.0 - progress) * 2.0;
    float ring = sqrt(1.0 - height * height);
    return vec3(cos(angle) * ring, height, sin(angle) * ring) * radius;
  }

  float stepTo(float stage) {
    return stagger(clamp(uStage - stage + 1.0, 0.0, 1.0));
  }

  void main() {
    float index = float(gl_VertexID);
    float toNetwork = stepTo(1.0);
    float toChart = stepTo(2.0);
    float toFlow = stepTo(3.0);
    float toSurface = stepTo(4.0);
    float toFocus = stepTo(5.0);
    float inChart = toChart * (1.0 - toFlow);
    float inFlow = toFlow * (1.0 - toSurface);

    float progress = flowProgress();
    vec3 point = mix(scattered(), mix(aLinkStart, aLinkEnd, fract(aSeed * 7.0 + uTime * 0.09)), toNetwork);
    point = mix(point, mix(aChartFrom, aChart, uFilterMix), toChart);
    point = mix(point, flowing(progress), toFlow);
    point = mix(point, surface(index), toSurface);
    point = mix(point, converged(index), toFocus);

    vec4 steps = vec4(toNetwork, toChart, toFlow, toSurface);
    float transit = dot(steps, 1.0 - steps) + toFocus * (1.0 - toFocus);
    point.y += transit * sin(aSeed * 31.0) * 1.6;
    point.z += transit * cos(aSeed * 47.0) * 1.6;

    vec4 viewPoint = modelViewMatrix * vec4(point, 1.0);
    float depth = -viewPoint.z;
    float shown = mix(1.0, mix(aVisibleFrom, aVisible, uFilterMix), inChart);
    float size = mix(0.035 + aSeed * 0.035, 0.03 + aSeed * 0.02, toNetwork);
    size = mix(size, 0.06, inFlow);
    size = mix(size, 0.108, inChart);

    gl_Position = projectionMatrix * viewPoint;
    gl_PointSize = size * shown * uPointScale / depth;

    vec3 quiet = mix(uFarColor, uNearColor, aSeed * aSeed);
    vec3 loose = aSeed > 0.9 ? uSparkColor : quiet;
    vec3 flow = mix(quiet, uSparkColor, smoothstep(FLOW_CHECK - 0.02, FLOW_CHECK + 0.04, progress));
    flow = mix(flow, uGroupColors[0], smoothstep(0.05, 0.4, flowDetour(progress)));
    vColor = mix(mix(loose, flow, inFlow), uGroupColors[int(aGroup + 0.5)], inChart);
    vOpacity = shown * mix(smoothstep(uDistance + 7.0, uDistance - 4.0, depth), 1.0, inChart);
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float distanceToCenter = length(gl_PointCoord - 0.5);
    float alpha = (1.0 - smoothstep(0.42, 0.5, distanceToCenter)) * vOpacity;
    if (alpha < 0.05) discard;
    gl_FragColor = vec4(vColor, alpha);
    #include <colorspace_fragment>
  }
`;
