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
      color = mix(uBase, uColor, 0.28 + 0.27 * light + 0.27 * band);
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
