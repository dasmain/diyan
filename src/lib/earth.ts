// The photo only covers the latitudes that can ever be seen at this tilt.
const PHOTO_TOP = 67;
const PHOTO_BOTTOM = -4;
const VIEW_LATITUDE = -25;
/** Share of the globe's height that shows above the bottom of the canvas. */
const VISIBLE = 0.3;

const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

// No mesh: each pixel works out which point of the globe it is looking at.
const FRAGMENT = `
precision highp float;
uniform vec2 center;
uniform float radius, longitude, nightBelow;
uniform sampler2D photo;

void main() {
  vec2 p = (gl_FragCoord.xy - center) / radius;
  float d = length(p);
  if (d >= 1.0) { gl_FragColor = vec4(0.0); return; }

  vec3 n = vec3(p, sqrt(1.0 - d * d));
  float tilt = radians(${VIEW_LATITUDE.toFixed(1)});
  float north = n.y * cos(tilt) + n.z * sin(tilt);
  float east = atan(n.x, n.z * cos(tilt) - n.y * sin(tilt));
  float latitude = degrees(asin(clamp(north, -1.0, 1.0)));
  vec3 land = texture2D(photo, vec2(
    (degrees(east) + longitude) / 360.0 + 0.5,
    (${PHOTO_TOP.toFixed(1)} - latitude) / ${(PHOTO_TOP - PHOTO_BOTTOM).toFixed(1)}
  )).rgb;

  // night falls before the footer text starts, so the text stays readable
  float day = smoothstep(nightBelow, min(nightBelow + 0.28, 1.0), n.y);
  float sun = 0.5 + 0.8 * max(dot(n, normalize(vec3(-0.35, 0.8, 0.5))), 0.0);
  float brightness = dot(land, vec3(0.3, 0.59, 0.11));
  vec3 night = mix(vec3(brightness), land, 0.4) * vec3(0.12, 0.15, 0.26);
  vec3 color = mix(night, land * sun, day);
  color += vec3(0.2, 0.6, 1.0) * pow(1.0 - n.z, 3.0) * day * 0.8;

  float alpha = clamp((1.0 - d) * radius / 3.0, 0.0, 1.0);
  gl_FragColor = vec4(min(color, 1.0) * alpha, alpha);
}`;

/** Prepares the globe, or returns null where the browser cannot draw it. */
export function createEarth(canvas: HTMLCanvasElement, photo: ImageBitmap) {
  const gl = canvas.getContext("webgl2", { antialias: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "corner");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // one triangle large enough to cover the whole canvas
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const center = uniform("center");
  const radius = uniform("radius");
  const longitude = uniform("longitude");
  const nightBelow = uniform("nightBelow");

  /** facing: the longitude in the middle; dark: share of the canvas, from the bottom, kept in night. */
  return (facing: number, dark: number) => {
    const { width, height } = canvas;
    const r = height / (VISIBLE * 2);
    gl.viewport(0, 0, width, height);
    gl.uniform2f(center, width / 2, height - r);
    gl.uniform1f(radius, r);
    gl.uniform1f(longitude, facing % 360);
    gl.uniform1f(nightBelow, 1 - VISIBLE * 2 * (1 - dark));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
