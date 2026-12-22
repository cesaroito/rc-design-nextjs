export const vertexShader = /* glsl */ `
  uniform float uStage;
  uniform float uTime;
  uniform float uFilterMix;
  uniform float uPointScale;
  uniform float uDistance;
  uniform float uPointerForce;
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

  void main() {
    float toNetwork = stagger(clamp(uStage, 0.0, 1.0));
    float toChart = stagger(clamp(uStage - 1.0, 0.0, 1.0));

    vec3 network = mix(aLinkStart, aLinkEnd, fract(aSeed * 7.0 + uTime * 0.09));
    vec3 chart = mix(aChartFrom, aChart, uFilterMix);
    vec3 point = mix(mix(scattered(), network, toNetwork), chart, toChart);

    float transit = toNetwork * (1.0 - toNetwork) + toChart * (1.0 - toChart);
    point.y += transit * sin(aSeed * 31.0) * 1.6;
    point.z += transit * cos(aSeed * 47.0) * 1.6;

    vec4 viewPoint = modelViewMatrix * vec4(point, 1.0);
    float depth = -viewPoint.z;
    float shown = mix(1.0, mix(aVisibleFrom, aVisible, uFilterMix), toChart);
    float size = mix(mix(0.035 + aSeed * 0.035, 0.03 + aSeed * 0.02, toNetwork), 0.108, toChart);

    gl_Position = projectionMatrix * viewPoint;
    gl_PointSize = size * shown * uPointScale / depth;

    vec3 quiet = mix(uFarColor, uNearColor, aSeed * aSeed);
    vec3 loose = aSeed > 0.9 ? uSparkColor : quiet;
    vColor = mix(loose, uGroupColors[int(aGroup + 0.5)], toChart);
    vOpacity = shown * mix(smoothstep(uDistance + 7.0, uDistance - 4.0, depth), 1.0, toChart);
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
