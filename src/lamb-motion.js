// Traced in artwork coordinates. Soft edges let the printed shapes deform
// without exposing seams or moving the portrait, lamb, or stage curtains.
const width = 1311;
const height = 1888;
const opening = `M213 532 C275 540 342 540 377 536 C495 580 641 573 728 556
  C791 637 885 704 969 728 Q1000 733 1027 709 C1021 952 1027 1288 1047 1502
  L1048 1639 L222 1690 C220 1387 214 1077 213 532 Z`;
const subject = `M238 1190 Q277 1130 295 1080 C299 1056 313 1017 325 977
  C326 935 342 884 343 859 C334 826 346 806 344 782 C346 723 353 682 390 671
  C416 648 449 618 486 615 C544 603 587 622 625 655 C648 680 650 718 658 753
  C664 784 660 818 669 845 C704 849 724 882 738 911 L789 1016
  C841 1010 898 1029 924 1062 C959 1048 997 1058 1017 1104 Q1036 1135 1012 1178
  L1064 1180 L1083 1555 L886 1645 L651 1664 L440 1650 L213 1600 L213 1190 Z`;
const wings = `M207 766 C229 752 251 766 269 785 Q304 833 349 858
  L354 987 L301 1080 C266 1085 228 1077 211 1055 Q193 1017 229 991
  C195 981 195 894 224 880 Q194 848 207 766 Z
  M715 896 C802 874 867 838 930 777 C955 750 984 763 993 786
  C1002 817 973 858 954 876 C981 874 1008 888 1006 918
  Q1005 964 950 991 C981 1001 982 1034 950 1067 L909 1086 L781 1037 Z`;
const clouds = `M-60 1730 C-9 1680 9 1647 34 1587 C60 1531 113 1506 166 1508
  C228 1500 267 1550 312 1585 C367 1567 414 1575 449 1611 C498 1565 550 1569 590 1599
  C631 1630 638 1660 664 1622 C695 1537 787 1509 847 1557 L882 1587
  C949 1580 955 1533 1008 1505 C1066 1476 1125 1495 1156 1529
  Q1181 1550 1200 1599 C1284 1599 1310 1634 1338 1715 L1368 1920 L-60 1920 Z`;

function makeMotionMask() {
  const mask = document.createElement('canvas');
  mask.width = 656;
  mask.height = 944;
  const ctx = mask.getContext('2d', { willReadFrequently: true });
  ctx.scale(mask.width / width, mask.height / height);
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  ctx.lineJoin = 'round';
  const pixels = new Uint8Array(mask.width * mask.height * 4).fill(255);

  function paint(outline, feather, operation = 'source-over') {
    const path = new Path2D(outline);
    ctx.globalCompositeOperation = operation;
    // Stepped strokes feather both additive masks and the foreground cutouts.
    for (let step = 8; step >= 1; step--) {
      ctx.globalAlpha = 1 / (step + 2);
      ctx.lineWidth = feather * step / 4;
      ctx.stroke(path);
    }
    ctx.globalAlpha = 1;
    ctx.fill(path);
  }

  function saveChannel(channel) {
    const { data } = ctx.getImageData(0, 0, mask.width, mask.height);
    for (let i = 0; i < data.length; i += 4) pixels[i + channel] = data[i + 3];
    ctx.clearRect(0, 0, width, height);
  }

  paint(opening, 5);
  paint(subject, 23, 'destination-out');
  paint(wings, 22, 'destination-out');
  saveChannel(0);

  paint(wings, 57);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fill(new Path2D(opening));
  paint(subject, 24, 'destination-out');
  saveChannel(1);

  paint(clouds, 62);
  saveChannel(2);

  return { width: mask.width, height: mask.height, pixels };
}

const vertexSource = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = position * vec2(0.5, -0.5) + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentSource = `
  precision highp float;
  uniform sampler2D artwork;
  uniform sampler2D motionMask;
  uniform float time;
  varying vec2 uv;
  const vec2 size = vec2(${width}.0, ${height}.0);

  void main() {
    vec2 p = uv * size;
    vec3 mask = texture2D(motionMask, uv).rgb;

    // Keep the waves inside the curtain opening and away from foreground details.
    float leftEdge = smoothstep(212.0, 236.0, p.x);
    float rightEdge = 1.0 - smoothstep(1005.0, 1027.0, p.x);
    float water = mask.r * leftEdge * rightEdge;
    float ripple = sin(p.y / 39.0 + p.x / 220.0 - time * 1.9);
    vec2 displacement = water * vec2(10.0 * ripple + 5.0 * sin(p.x / 83.0 + time),
      5.0 * sin(p.x / 92.0 + p.y / 64.0 - time * 1.6));

    // Hinges sit behind each shoulder. The free tips travel furthest.
    float side = step(600.0, p.x);
    vec2 hinge = mix(vec2(354.0, 945.0), vec2(727.0, 904.0), side);
    vec2 span = p - hinge;
    float flap = sin(time * 1.95 - side * 0.24);
    float angle = mix(-0.108, 0.108, side) * flap;
    vec2 hingeMotion = vec2(-span.y * angle + span.x * 0.1 * flap, span.x * angle);
    displacement += mask.g * leftEdge * rightEdge * hingeMotion;

    // A long sway with smaller waves lets neighboring clouds drift out of phase.
    float cloudPhase = p.x / 270.0 + time * 0.63;
    float cloudBase = 1.0 - smoothstep(1760.0, 1888.0, p.y);
    float cloudSides = smoothstep(0.0, 42.0, p.x) * (1.0 - smoothstep(1269.0, 1311.0, p.x));
    displacement += mask.b * cloudBase * vec2(cloudSides * 19.0 * sin(cloudPhase),
      30.0 * sin(cloudPhase + 0.8) + 6.0 * sin(p.x / 100.0 - time * 0.91));

    // Ease out of the still when first starting the motion.
    float start = smoothstep(0.0, 0.9, time);
    vec3 color = texture2D(artwork, uv + displacement * start / size).rgb;
    float reflection = ripple * 0.035 * water * start;
    gl_FragColor = vec4(color * (1.0 + reflection), 1.0);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader));
  }
  return shader;
}

function makeRenderer(gl, image) {
  const program = gl.createProgram();
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  function bindTexture(name, unit) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
  }

  bindTexture('artwork', 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

  const mask = makeMotionMask();
  bindTexture('motionMask', 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, mask.width, mask.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, mask.pixels);
  if (gl.getError() !== gl.NO_ERROR) throw new Error('Unable to load artwork textures');

  const time = gl.getUniformLocation(program, 'time');
  return (elapsed) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform1f(time, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export async function mountLamb(figure) {
  const image = figure.querySelector('img');
  const canvas = figure.querySelector('canvas');
  const control = figure.querySelector('button');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  try {
    await image.decode();
  } catch {
    return;
  }

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
  if (!gl) return;

  let render;
  let playing = !reducedMotion.matches;
  let inView = false;
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;

  function draw() {
    const density = Math.min(devicePixelRatio, 2);
    const pixelWidth = Math.max(1, Math.round(image.clientWidth * density));
    const pixelHeight = Math.max(1, Math.round(image.clientHeight * density));
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    render(elapsed);
  }

  function tick(now) {
    if (previousTime) elapsed += Math.min(now - previousTime, 50) / 1000;
    previousTime = now;
    draw();
    canvas.hidden = false;
    frame = requestAnimationFrame(tick);
  }

  function update() {
    control.textContent = playing ? 'Pause motion' : 'Play motion';
    control.toggleAttribute('data-playing', playing);
    if (render && playing && inView && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    }
  }

  function initialize() {
    try {
      render = makeRenderer(gl, image);
    } catch {
      render = undefined;
    }
    control.hidden = !render;
    update();
  }

  initialize();
  if (!render) return;

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  }).observe(image);
  new ResizeObserver(() => {
    if (render && !canvas.hidden) draw();
  }).observe(image);

  control.addEventListener('click', () => {
    playing = !playing;
    update();
  });
  document.addEventListener('visibilitychange', update);
  reducedMotion.addEventListener('change', () => {
    playing = !reducedMotion.matches;
    if (!playing) {
      elapsed = 0;
      canvas.hidden = true;
    }
    update();
  });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    render = undefined;
    canvas.hidden = control.hidden = true;
    update();
  });
  canvas.addEventListener('webglcontextrestored', initialize);
}
