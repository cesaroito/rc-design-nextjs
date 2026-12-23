export const stateVertexShader = /* glsl */ `
  uniform float uHeight;
  varying vec3 vPoint;
  varying vec3 vNormal;

  void main() {
    vPoint = vec3(position.xy, position.z * uHeight);
    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const stateFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uBase;
  uniform vec3 uShade;
  uniform float uGlow;
  uniform float uHeight;
  // Fração da altura acumulada até o fim de cada mês.
  uniform float uMonths[12];
  varying vec3 vPoint;
  varying vec3 vNormal;

  const float DOT_GAP = 0.13;

  void main() {
    vec3 color;
    if (vNormal.z > 0.5) {
      // Topo: a mesma linguagem de pontos do restante do site.
      vec2 cell = fract(vPoint.xy / DOT_GAP) - 0.5;
      float soft = fwidth(vPoint.x / DOT_GAP) + fwidth(vPoint.y / DOT_GAP);
      float dotMask = 1.0 - smoothstep(0.3 - soft, 0.3 + soft, length(cell));
      color = mix(mix(uBase, uColor, 0.7), uColor, dotMask);
    } else {
      // Laterais: uma faixa por mês, de janeiro na base a dezembro no topo.
      float light = 0.5 + 0.5 * dot(normalize(vNormal.xy + 0.0001), vec2(0.55, -0.83));
      float level = vPoint.z / uHeight;
      float soft = fwidth(level);
      float band = 0.0;
      for (int month = 0; month < 11; month++) {
        float passed = smoothstep(uMonths[month] - soft, uMonths[month] + soft, level);
        band = mix(band, 1.0 - band, passed);
      }
      color = mix(uShade, uColor, 0.28 + 0.27 * light + 0.27 * band);
    }
    gl_FragColor = vec4(mix(color, vec3(1.0), uGlow * 0.12), 1.0);
    #include <colorspace_fragment>
  }
`;

export const floorVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPointScale;
  varying float vFade;

  void main() {
    float reach = length(position.xy);
    vec3 point = position;
    point.z += sin(reach * 1.6 - uTime * 0.8) * 0.05;
    vFade = 1.0 - smoothstep(3.0, 6.5, reach);
    vec4 viewPoint = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * viewPoint;
    gl_PointSize = 0.045 * uPointScale / -viewPoint.z;
  }
`;

export const floorFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vFade;

  void main() {
    float alpha = (1.0 - smoothstep(0.35, 0.5, length(gl_PointCoord - 0.5))) * vFade * 0.4;
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(uColor, alpha);
    #include <colorspace_fragment>
  }
`;

export const hexagonVertexShader = /* glsl */ `
  attribute vec2 aCenter;
  // Densidade em habitantes por km².
  attribute float aDensity;
  attribute float aState;
  // Parte da população somada antes deste lugar, do mais denso ao menos denso.
  attribute float aRank;
  uniform float uMaximum;
  uniform float uRelief;
  uniform float uShare;
  uniform float uHeight;
  uniform float uHovered;
  uniform float uScope[27];
  uniform vec3 uBase;
  uniform vec3 uLow;
  uniform vec3 uHigh;
  uniform vec3 uAccent;
  varying vec3 vColor;
  varying vec3 vNormal;
  varying float vLevel;

  void main() {
    float scope = uScope[int(aState + 0.5)];
    float level = min(aDensity / uMaximum, 1.0);
    // Proporcional ou realçado: a raiz aumenta os valores pequenos sem mudar a ordem.
    float height = 0.03 + uHeight * mix(level, pow(level, 0.4), uRelief) * scope;
    float tone = clamp(log(1.0 + aDensity) / log(1.0 + uMaximum), 0.0, 1.0);
    float chosen = step(aRank, uShare - 0.0001) * scope;
    vec3 color = mix(mix(uLow, uHigh, tone * 0.75), uAccent, chosen);
    color = mix(mix(uBase, uLow, 0.45), color, scope);
    vColor = mix(color, vec3(1.0), step(abs(float(gl_InstanceID) - uHovered), 0.5) * 0.35);
    vNormal = normal;
    vLevel = position.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy + aCenter, position.z * height, 1.0);
  }
`;

export const hexagonFragmentShader = /* glsl */ `
  uniform vec3 uShade;
  varying vec3 vColor;
  varying vec3 vNormal;
  varying float vLevel;

  void main() {
    float light = 0.5 + 0.5 * dot(normalize(vNormal.xy + 0.0001), vec2(0.55, -0.83));
    // A base mais escura separa as torres vizinhas.
    float side = (0.4 + 0.3 * light) * mix(0.65, 1.0, vLevel);
    gl_FragColor = vec4(mix(uShade, vColor, vNormal.z > 0.5 ? 1.0 : side), 1.0);
    #include <colorspace_fragment>
  }
`;

// Torre de um município: a altura passa do valor anterior para o novo quando o filtro muda.
export const cityVertexShader = /* glsl */ `
  attribute vec2 aCenter;
  attribute float aFrom;
  attribute float aLevel;
  attribute float aState;
  // 1 para as primeiras do ranking.
  attribute float aMark;
  uniform float uMix;
  uniform float uRelief;
  uniform float uHeight;
  uniform float uHovered;
  uniform float uSelected;
  uniform float uScope[27];
  uniform vec3 uBase;
  uniform vec3 uLow;
  uniform vec3 uHigh;
  uniform vec3 uAccent;
  varying vec3 vColor;
  varying vec3 vNormal;
  varying float vLevel;

  bool isTower(float index) { return abs(float(gl_InstanceID) - index) < 0.5; }

  void main() {
    float scope = uScope[int(aState + 0.5)];
    float level = mix(aFrom, aLevel, uMix);
    float tone = pow(level, 0.4);
    float height = 0.05 + uHeight * mix(level, tone, uRelief) * scope;
    vec3 color = mix(uLow, uHigh, 0.2 + tone * 0.7);
    if (aMark > 0.5 || isTower(uSelected)) color = uAccent;
    color = mix(mix(uBase, uLow, 0.6), color, scope);
    vColor = mix(color, vec3(1.0), isTower(uHovered) || isTower(uSelected) ? 0.4 : 0.0);
    vNormal = normal;
    vLevel = position.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy + aCenter, position.z * height, 1.0);
  }
`;
