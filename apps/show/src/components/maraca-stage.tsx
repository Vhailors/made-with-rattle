"use client";

import { useEffect, useRef } from "react";

/**
 * The opening scene. The page first shows a still render of the same set
 * (made with Baku). When a mouse moves over it, or a finger taps or drags
 * sideways, this component loads three.js, rebuilds the set live and fades it
 * in over the still once its first frame is drawn. Until then nothing of it
 * loads, so a phone that only scrolls past never pays for it. Drag turns the
 * maraca; the first scroll shakes it once and sends a ripple through the
 * halftone floor, a port of ThreeUI's Amber Halftone (MIT,
 * github.com/MengTo/threeui). Reduced motion keeps the still.
 *
 * Coordinates copy the Blender set: Blender (x, y, z) is three (x, z, -y),
 * metres, so the live camera frames the maraca where the still has it.
 */
export function MaracaStage({ glb }: { glb: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;

    if (!host) return;
    const stage = host.closest<HTMLElement>("[data-stage]");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stage?.setAttribute("data-stage", "still");

      return;
    }

    let disposed = false;
    let cleanup = () => {};

    const asked = new AbortController();

    const start = async () => {
      asked.abort();
      const THREE = await import("three");
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");

      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;

      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      } catch {
        stage?.setAttribute("data-stage", "still");

        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.AgXToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor(0x080706, 1);
      const canvas = renderer.domElement;
      canvas.setAttribute("aria-hidden", "true");
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x080706, 1.6, 4.2);
      const camera = new THREE.PerspectiveCamera(21, 1.6, 0.05, 20);

      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 12),
        new THREE.MeshStandardMaterial({ color: 0x0f0c0a, roughness: 0.85 }),
      );

      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.03, 64),
        new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.4 }),
      );

      plinth.position.y = 0.015;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      scene.add(plinth);

      const key = new THREE.SpotLight(0xffc78c, 9, 4, 0.16, 0.65, 1.2);
      key.position.set(0.06, 1.35, 0.4);
      key.target.position.set(0, 0.15, 0);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0004;
      scene.add(key, key.target);
      const rim = new THREE.DirectionalLight(0xffdcb3, 0.5);
      rim.position.set(-0.25, 0.75, -0.45);
      scene.add(rim, new THREE.AmbientLight(0x2a2018, 0.35));

      // Halftone floor: a grid of dots whose size follows a ring wave out from the
      // plinth. `pulse` adds a travelling ring when the maraca shakes.
      const spacing = 0.018;
      const half = 64;
      const positions: number[] = [];

      for (let x = -half; x <= half; x++) {
        for (let z = -half; z <= half; z++) positions.push(x * spacing, 0.0015, z * spacing);
      }

      const dotsGeometry = new THREE.BufferGeometry();
      dotsGeometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));

      const uniforms = {
        time: { value: 0 },
        pulseAt: { value: -10 },
        pixelRatio: { value: renderer.getPixelRatio() },
        amber: { value: new THREE.Color(0xe3a35f) },
        ivory: { value: new THREE.Color(0xefe7da) },
      };

      const dotsMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms,
        vertexShader: /* glsl */ `
          uniform float time;
          uniform float pulseAt;
          uniform float pixelRatio;
          varying float vScale;
          varying float vDist;
          void main() {
            float dist = length(position.xz);
            float wave = sin(dist * 34.0 - time * 2.2) * 0.5 + 0.5;
            float since = time - pulseAt;
            float ring = exp(-pow((dist - since * 0.55) * 18.0, 2.0)) * exp(-since * 0.9);
            float fade = smoothstep(1.15, 0.08, dist);
            vScale = (wave * 0.55 + ring * 1.6) * fade;
            vDist = dist;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = (1.0 + vScale * 3.4) * pixelRatio * (1.1 / -mv.z);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 amber;
          uniform vec3 ivory;
          varying float vScale;
          varying float vDist;
          void main() {
            vec2 c = gl_PointCoord - 0.5;
            if (length(c) > 0.5) discard;
            vec3 colour = mix(ivory, amber, smoothstep(0.05, 0.6, vDist));
            gl_FragColor = vec4(colour, vScale * 0.5);
          }
        `,
      });

      scene.add(new THREE.Points(dotsGeometry, dotsMaterial));

      const pivot = new THREE.Group();
      pivot.position.y = 0.03;
      scene.add(pivot);
      const gltf = await new GLTFLoader().loadAsync(glb).catch(() => null);

      if (disposed || !gltf) {
        renderer.dispose();
        canvas.remove();

        if (!gltf) stage?.setAttribute("data-stage", "still");

        return;
      }

      gltf.scene.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        node.castShadow = true;

        if (node.material instanceof THREE.MeshStandardMaterial) node.material.roughness = 0.34;
      });
      gltf.scene.rotation.y = 0.5;
      pivot.add(gltf.scene);

      const target = new THREE.Vector3();

      const fit = () => {
        const { width, height } = host.getBoundingClientRect();

        if (!width || !height) return;
        const aspect = width / height;
        renderer.setSize(width, height, false);
        camera.aspect = aspect;
        // Wide screens keep the still's framing, maraca right of the headline;
        // tall screens lift it into the upper half, clear of the text.
        const wide = aspect > 1.1;
        const horizontalFov = 33.4;
        camera.fov = wide
          ? (2 * Math.atan(Math.tan((horizontalFov * Math.PI) / 360) / aspect) * 180) / Math.PI
          : 30;
        camera.position.set(wide ? 0.1 : 0.04, wide ? 0.42 : 0.32, wide ? 1.15 : 1.45);
        target.set(wide ? -0.11 : 0, wide ? 0.15 : 0.0, 0);
        camera.lookAt(target);
        camera.updateProjectionMatrix();
      };

      fit();
      const resize = new ResizeObserver(fit);
      resize.observe(host);

      // Drag to turn, damped; release coasts back to a slow idle turn.
      let spin = 0;
      let spinVelocity = 0;
      let dragging = false;
      let lastX = 0;

      const onDown = (event: PointerEvent) => {
        dragging = true;
        lastX = event.clientX;
        host.setPointerCapture(event.pointerId);
      };

      const onMove = (event: PointerEvent) => {
        if (!dragging) return;
        spinVelocity = (event.clientX - lastX) * 0.012;
        lastX = event.clientX;
      };

      const onUp = () => {
        dragging = false;
      };

      host.addEventListener("pointerdown", onDown);
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerup", onUp);
      host.addEventListener("pointercancel", onUp);

      const clock = new THREE.Clock();
      let shakeAt = -10;

      const onScroll = () => {
        if (shakeAt > 0) return;
        shakeAt = clock.getElapsedTime();
        uniforms.pulseAt.value = shakeAt;
        window.removeEventListener("scroll", onScroll);
      };

      window.addEventListener("scroll", onScroll, { passive: true });

      let visible = true;

      const seen = new IntersectionObserver(([entry]) => {
        visible = Boolean(entry?.isIntersecting);
      });

      seen.observe(host);

      let frame = 0;
      let first = true;

      const loop = () => {
        frame = requestAnimationFrame(loop);

        if (!visible) return;
        const t = clock.getElapsedTime();
        uniforms.time.value = t;
        spin += spinVelocity;
        spinVelocity *= dragging ? 0.6 : 0.94;

        if (!dragging && Math.abs(spinVelocity) < 0.0004) spin += 0.0016;
        const since = t - shakeAt;
        const shake = since > 0 && since < 0.9 ? Math.sin(since * 42) * 0.2 * (1 - since / 0.9) : 0;
        pivot.rotation.set(0, spin, shake);
        renderer.render(scene, camera);

        if (first) {
          first = false;
          stage?.setAttribute("data-stage", "live");
        }
      };

      loop();

      cleanup = () => {
        cancelAnimationFrame(frame);
        resize.disconnect();
        seen.disconnect();
        window.removeEventListener("scroll", onScroll);
        host.removeEventListener("pointerdown", onDown);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerup", onUp);
        host.removeEventListener("pointercancel", onUp);
        dotsGeometry.dispose();
        dotsMaterial.dispose();
        renderer.dispose();
        canvas.remove();
      };
    };

    const surface = stage ?? host;
    let touchedAt = 0;

    surface.addEventListener("pointerdown", (event) => void (touchedAt = event.clientX), { signal: asked.signal });
    surface.addEventListener("click", () => void start(), { signal: asked.signal });
    surface.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "mouse" || Math.abs(event.clientX - touchedAt) > 8) void start();
      },
      { signal: asked.signal },
    );

    return () => {
      disposed = true;
      asked.abort();
      cleanup();
    };
  }, [glb]);

  return <div ref={hostRef} className="opening__live" />;
}
