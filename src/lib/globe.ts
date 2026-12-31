import { COUNTRIES } from "@/data/countries";
import { createShaderCanvas } from "./shaderCanvas";

const RAD = Math.PI / 180;
/** px around the globe, inside the canvas, for its glow */
export const GLOBE_MARGIN = 28;

export type View = { lat: number; lon: number };

// No mesh and no list of dots: each pixel finds the grid dot it belongs to
// and looks up whether that dot is on land.
const FRAGMENT = `
precision highp float;
uniform vec2 center, view;
uniform float radius, margin;
uniform vec4 pins[${COUNTRIES.length}];
uniform sampler2D land;
const float STEP = 1.55;

void main() {
  vec2 p = (gl_FragCoord.xy - center) / radius;
  float d = length(p);
  float edge = clamp((1.0 - d) * radius / 2.0, 0.0, 1.0);
  float halo = clamp(1.0 - (d - 1.0) * radius / margin, 0.0, 1.0);
  halo = halo * halo * halo * (0.3 + 0.25 * dot(p / max(d, 0.001), vec2(-0.53, 0.85)));
  vec4 color = vec4(vec3(0.13, 0.83, 0.93), 1.0) * halo;

  if (edge > 0.0) {
    vec3 n = vec3(p, sqrt(max(1.0 - d * d, 0.0)));
    float north = n.y * cos(view.x) + n.z * sin(view.x);
    float ahead = n.z * cos(view.x) - n.y * sin(view.x);
    float lat = degrees(asin(clamp(north, -1.0, 1.0)));
    float lon = mod(degrees(atan(n.x, ahead) + view.y) + 540.0, 360.0);

    float dotLat = (floor(lat / STEP) + 0.5) * STEP;
    float shrink = cos(radians(dotLat));
    float gap = 360.0 / max(floor(360.0 * shrink / STEP), 1.0);
    float dotLon = (floor(lon / gap) + 0.5) * gap;
    float isLand = texture2D(land, vec2(dotLon / 360.0, 0.5 - dotLat / 180.0)).r;
    float away = length(vec2((lon - dotLon) * shrink, lat - dotLat)) / STEP;
    float blur = 57.3 / (radius * STEP * max(n.z, 0.25));
    float ink = isLand * (1.0 - smoothstep(0.33 - blur, 0.33 + blur, away));

    float east = radians(dotLon - 180.0);
    vec3 spot = vec3(shrink * sin(east), sin(radians(dotLat)), shrink * cos(east));
    float lit = 0.0;
    for (int i = 0; i < ${COUNTRIES.length}; i++) {
      float apart = degrees(acos(clamp(dot(spot, pins[i].xyz), -1.0, 1.0)));
      lit = max(lit, 1.0 - smoothstep(pins[i].w * 0.6, pins[i].w * 1.15, apart));
    }

    float sun = 0.45 + 0.55 * max(dot(n, normalize(vec3(-0.45, 0.65, 0.6))), 0.0);
    vec3 globe = mix(vec3(0.015, 0.02, 0.09), vec3(0.05, 0.07, 0.22), sun * n.z);
    vec3 dots = mix(vec3(0.34, 0.38, 0.68) * sun, vec3(0.13, 0.83, 0.93), lit);
    globe = mix(globe, dots, ink * mix(0.35, 1.0, n.z));
    globe += vec3(0.13, 0.6, 0.95) * pow(1.0 - n.z, 3.5) * 0.55 * sun;
    color = mix(color, vec4(globe, 1.0), edge);
  }
  gl_FragColor = color;
}`;

/** Where a place sits on the globe: x right, y down, z towards the visitor, all -1 to 1. */
export function toScreen(place: View, view: View) {
  const lat = place.lat * RAD;
  const tilt = view.lat * RAD;
  const east = (place.lon - view.lon) * RAD;
  return {
    x: Math.cos(lat) * Math.sin(east),
    y: Math.cos(lat) * Math.cos(east) * Math.sin(tilt) - Math.sin(lat) * Math.cos(tilt),
    z: Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(east) * Math.cos(tilt),
  };
}

/** Prepares the dotted globe, or returns null where the browser cannot draw it. */
export function createGlobe(canvas: HTMLCanvasElement, land: ImageBitmap) {
  const shader = createShaderCanvas(canvas, FRAGMENT, land);
  if (!shader) return null;
  const { gl, uniform, draw } = shader;
  // neighbouring pixels can read far apart dots, which confuses mipmaps
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.uniform4fv(
    uniform("pins"),
    COUNTRIES.flatMap(({ lat, lon, glow }) => {
      const { x, y, z } = toScreen({ lat, lon }, { lat: 0, lon: 0 });
      return [x, -y, z, glow];
    }),
  );
  const center = uniform("center");
  const radius = uniform("radius");
  const margin = uniform("margin");
  const angles = uniform("view");

  return (view: View) => {
    const ratio = canvas.width / canvas.clientWidth;
    gl.uniform2f(center, canvas.width / 2, canvas.height / 2);
    gl.uniform1f(radius, canvas.width / 2 - GLOBE_MARGIN * ratio);
    gl.uniform1f(margin, GLOBE_MARGIN * ratio);
    gl.uniform2f(angles, view.lat * RAD, view.lon * RAD);
    draw();
  };
}
