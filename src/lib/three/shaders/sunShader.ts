export const sunVertexShader = `
  varying vec2 vUv;
  varying vec3 vPosition;
  varying vec3 vNormal;

  void main() {
    vUv = uv;
    vPosition = position;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const sunFragmentShader = `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  // Procedural noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    float freq = 1.8;
    for (int i = 0; i < 6; i++) {
      val += amp * noise(p * freq + uTime * 0.07);
      freq *= 2.1;
      amp *= 0.48;
    }
    return val;
  }

  void main() {
    // Plasma surface with layered noise
    float plasma = fbm(vUv * 4.0 + vec2(uTime * 0.05, uTime * 0.03));
    float plasma2 = fbm(vUv * 7.0 - vec2(uTime * 0.04, -uTime * 0.06));
    float combined = plasma * 0.65 + plasma2 * 0.35;

    // Color gradient: deep orange core → bright gold → white hot spots
    vec3 deepOrange = vec3(0.95, 0.22, 0.0);
    vec3 orange     = vec3(1.0,  0.50, 0.0);
    vec3 gold       = vec3(1.0,  0.80, 0.15);
    vec3 white      = vec3(1.0,  0.97, 0.85);

    vec3 baseColor = mix(deepOrange, orange, combined);
    baseColor = mix(baseColor, gold, clamp(combined - 0.4, 0.0, 1.0) * 2.0);
    baseColor = mix(baseColor, white, clamp(combined - 0.72, 0.0, 1.0) * 4.0);

    // Limb darkening — edges darker like a real star
    float fresnel = dot(vNormal, vec3(0.0, 0.0, 1.0));
    fresnel = clamp(fresnel, 0.0, 1.0);
    baseColor *= 0.6 + 0.4 * fresnel;

    // Solar flare brightening at equator band
    float flare = sin(vUv.y * 3.14159) * 0.15 * sin(uTime * 0.8 + plasma * 6.28);
    baseColor += vec3(1.0, 0.6, 0.1) * max(flare, 0.0);

    gl_FragColor = vec4(baseColor, 1.0);
  }
`;
