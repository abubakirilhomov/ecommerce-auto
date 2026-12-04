import { CarGallery, initCarGallery } from './CarGallery.js';
import { CAR_PLACEHOLDER } from './CarCard.js';
import { escapeHtml, sanitizeUrl } from '../../utils/sanitize.js';

const BODY_COLORS = [
  { label: 'Белый', value: '#f4f4f2' },
  { label: 'Серебристый', value: '#9ba6b2' },
  { label: 'Синий', value: '#1769aa' },
  { label: 'Красный', value: '#c83232' },
  { label: 'Черный', value: '#20252b' },
];

const ANGLE_LABELS = {
  front: 'Спереди',
  right: 'Справа',
  back: 'Сзади',
  left: 'Слева',
};

const CAMERA_VIEWS = {
  front: [0, 2.25, 6.2],
  right: [6.2, 2.25, 0],
  back: [0, 2.25, -6.2],
  left: [-6.2, 2.25, 0],
};

function getAngleImages(car) {
  const angleImages = car?.angles && typeof car.angles === 'object'
    ? Object.entries(ANGLE_LABELS)
        .map(([key, label]) => ({ label, url: car.angles[key] }))
        .filter((item) => typeof item.url === 'string' && item.url.trim())
    : [];
  const source = angleImages.length
    ? angleImages
    : (Array.isArray(car?.images) ? car.images : []).map((url, index) => ({
        label: `Фото ${index + 1}`,
        url,
      }));

  return source.slice(0, 4).map((item) => ({
    label: item.label,
    url: sanitizeUrl(String(item.url || ''), CAR_PLACEHOLDER, {
      allowedProtocols: ['http:', 'https:'],
    }),
  }));
}

/**
 * Рендерит вкладки фото и 3D/360° просмотра автомобиля.
 * @param {Object} car
 * @param {string} title
 * @returns {string}
 */
export function Car3DViewer(car, title = 'Автомобиль') {
  const angleImages = getAngleImages(car);
  const firstImage = angleImages[0] || { label: 'Фото автомобиля', url: CAR_PLACEHOLDER };
  const model3dUrl = sanitizeUrl(String(car?.model3dUrl || ''), '', {
    allowedProtocols: ['http:', 'https:'],
  });
  const thumbnails = angleImages.map((image, index) => `
    <button
      type="button"
      class="rounded-xl overflow-hidden border-2 ${index === 0 ? 'border-primary' : 'border-transparent'} opacity-80 hover:opacity-100 transition"
      data-car-angle-image="${index}"
      aria-label="Показать ракурс: ${escapeHtml(image.label)}"
      aria-pressed="${index === 0}"
    >
      <img src="${escapeHtml(image.url)}" alt="${escapeHtml(title)} — ${escapeHtml(image.label)}" loading="lazy" class="w-20 h-14 sm:w-24 sm:h-16 object-cover" />
    </button>
  `).join('');
  const colors = BODY_COLORS.map((color, index) => `
    <button
      type="button"
      class="h-9 w-9 rounded-full border-2 ${index === 0 ? 'border-primary ring-2 ring-primary/20' : 'border-base-300'}"
      style="background-color: ${color.value}"
      data-car-body-color="${color.value}"
      aria-label="Цвет кузова: ${color.label}"
      aria-pressed="${index === 0}"
    ></button>
  `).join('');

  return `
    <div class="car-media-viewer" data-car-media-viewer>
      <div role="tablist" aria-label="Просмотр автомобиля" class="tabs tabs-boxed mb-3 w-fit max-w-full">
        <button type="button" role="tab" class="tab tab-active" aria-selected="true" data-car-media-tab="photos">Фото</button>
        <button type="button" role="tab" class="tab" aria-selected="false" data-car-media-tab="3d">3D / 360° обзор</button>
      </div>

      <section data-car-media-panel="photos" aria-label="Фотографии автомобиля">
        ${CarGallery(car?.images, title)}
      </section>

      <section data-car-media-panel="3d" aria-label="3D и 360-градусный просмотр" class="hidden">
        <div class="relative overflow-hidden rounded-2xl border border-base-300 bg-base-200">
          <canvas data-car-3d-canvas class="block h-72 sm:h-96 w-full touch-none" aria-label="Интерактивная 3D-модель автомобиля"></canvas>
          <p data-car-3d-error class="hidden absolute inset-0 flex items-center justify-center p-6 text-center text-sm opacity-70">
            3D-просмотр недоступен в этом браузере. Используйте фотографии ниже.
          </p>
          <div class="absolute bottom-3 left-3 right-3 flex flex-wrap justify-center gap-2">
            ${Object.entries(ANGLE_LABELS).map(([angle, label]) => `
              <button type="button" class="btn btn-xs sm:btn-sm bg-base-100/90 border-base-300" data-car-camera-view="${angle}">${label}</button>
            `).join('')}
          </div>
        </div>

        <div class="mt-3 overflow-hidden rounded-2xl border border-base-300 bg-base-200">
          <img data-car-angle-preview src="${escapeHtml(firstImage.url)}" alt="${escapeHtml(title)} — ${escapeHtml(firstImage.label)}" class="h-44 sm:h-56 w-full object-cover transition-opacity duration-300" />
        </div>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="text-sm font-semibold">Цвет кузова</h3>
            ${model3dUrl
              ? '<p class="mt-2 text-sm text-base-content/65">Цвет задан в загруженной 3D-модели.</p>'
              : `<div class="mt-2 flex flex-wrap gap-2" role="group" aria-label="Выбор цвета кузова">${colors}</div>`}
          </div>
          <p class="text-xs text-base-content/60">Поворачивайте модель мышью или пальцем</p>
        </div>

        <div class="mt-4">
          <h3 class="text-sm font-semibold mb-2">Ракурсы автомобиля</h3>
          <div class="flex flex-wrap gap-2" data-car-angle-gallery>
            ${thumbnails || `<img src="${escapeHtml(firstImage.url)}" alt="${escapeHtml(title)}" class="w-24 h-16 rounded-xl object-cover" />`}
          </div>
        </div>
      </section>
    </div>
  `;
}

function addBox(THREE, parent, geometry, material, position, castShadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function createCarModel(THREE, scene) {
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: BODY_COLORS[0].value, metalness: 0.42, roughness: 0.34 });
  const glassMaterial = new THREE.MeshStandardMaterial({ color: '#233746', metalness: 0.2, roughness: 0.2 });
  const tireMaterial = new THREE.MeshStandardMaterial({ color: '#171a1d', roughness: 0.85 });
  const hubMaterial = new THREE.MeshStandardMaterial({ color: '#c4ccd2', metalness: 0.72, roughness: 0.28 });
  const body = new THREE.Group();
  const bodyGeometry = new THREE.BoxGeometry(2.05, 0.52, 4.15);
  const cabinGeometry = new THREE.BoxGeometry(1.62, 0.72, 1.92);

  addBox(THREE, body, bodyGeometry, bodyMaterial, [0, 0.68, 0]);
  addBox(THREE, body, new THREE.BoxGeometry(1.96, 0.25, 1.02), bodyMaterial, [0, 0.95, 1.28]);
  addBox(THREE, body, new THREE.BoxGeometry(1.9, 0.27, 0.72), bodyMaterial, [0, 0.9, -1.55]);
  addBox(THREE, body, cabinGeometry, glassMaterial, [0, 1.24, -0.05]);
  addBox(THREE, body, new THREE.BoxGeometry(1.72, 0.12, 1.98), bodyMaterial, [0, 1.64, -0.05]);

  for (const z of [-1.35, 1.35]) {
    for (const x of [-1.04, 1.04]) {
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 28), tireMaterial);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(x, 0.43, z);
      tire.castShadow = true;
      body.add(tire);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.275, 20), hubMaterial);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(x * 1.01, 0.43, z);
      body.add(hub);
    }
  }

  const headlightMaterial = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#f5dc9b', emissiveIntensity: 0.3 });
  addBox(THREE, body, new THREE.BoxGeometry(0.42, 0.12, 0.08), headlightMaterial, [-0.68, 0.76, 2.1], false);
  addBox(THREE, body, new THREE.BoxGeometry(0.42, 0.12, 0.08), headlightMaterial, [0.68, 0.76, 2.1], false);
  scene.add(body);

  const materials = new Set();
  const geometries = new Set();
  body.traverse((object) => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    if (Array.isArray(object.material)) object.material.forEach((material) => materials.add(material));
    else materials.add(object.material);
  });

  return { body, bodyMaterial, materials: [...materials], geometries: [...geometries] };
}

function normalizeExternalModel(THREE, gltfScene) {
  const body = gltfScene;
  const originalBounds = new THREE.Box3().setFromObject(body);
  const originalSize = originalBounds.getSize(new THREE.Vector3());
  const longestSide = Math.max(originalSize.x, originalSize.y, originalSize.z);
  if (!Number.isFinite(longestSide) || longestSide <= 0) {
    throw new Error('GLB model has no visible geometry');
  }

  body.scale.multiplyScalar(4.15 / longestSide);
  const bounds = new THREE.Box3().setFromObject(body);
  const center = bounds.getCenter(new THREE.Vector3());
  body.position.x -= center.x;
  body.position.z -= center.z;
  body.position.y -= bounds.min.y;

  const materials = new Set();
  const geometries = new Set();
  body.traverse((object) => {
    if (!object.isMesh) return;
    geometries.add(object.geometry);
    if (Array.isArray(object.material)) object.material.forEach((material) => materials.add(material));
    else if (object.material) materials.add(object.material);
  });

  return { body, bodyMaterial: null, materials: [...materials], geometries: [...geometries] };
}

async function mountThreeScene(canvas, root, car) {
  const model3dUrl = sanitizeUrl(String(car?.model3dUrl || ''), '', {
    allowedProtocols: ['http:', 'https:'],
  });
  let THREE;
  let OrbitControls;
  let renderer;
  try {
    [THREE, { OrbitControls }] = await Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js'),
    ]);
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch {
    root.querySelector('[data-car-3d-error]')?.classList.remove('hidden');
    canvas.classList.add('hidden');
    return { setColor: () => {}, setView: () => {}, destroy: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor('#edf1f5', 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(...CAMERA_VIEWS.front);

  scene.add(new THREE.HemisphereLight('#ffffff', '#8b99a7', 2.1));
  const keyLight = new THREE.DirectionalLight('#ffffff', 2.6);
  keyLight.position.set(-4, 8, 5);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight('#dceaff', 1.1);
  fillLight.position.set(5, 4, -4);
  scene.add(fillLight);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: '#edf1f5', roughness: 0.9 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  scene.add(floor);

  let model;
  try {
    if (model3dUrl) {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
      const gltf = await new GLTFLoader().loadAsync(model3dUrl);
      model = normalizeExternalModel(THREE, gltf.scene);
      scene.add(model.body);
    } else {
      model = createCarModel(THREE, scene);
    }
  } catch {
    root.querySelector('[data-car-3d-error]')?.classList.remove('hidden');
    canvas.classList.add('hidden');
    floor.geometry.dispose();
    floor.material.dispose();
    renderer.dispose();
    return { setColor: () => {}, setView: () => {}, destroy: () => {} };
  }

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.78, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.minDistance = 4.1;
  controls.maxDistance = 9;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.42;
  controls.update();

  let animationFrame = 0;
  let cameraTransition = null;
  const resizeObserver = typeof ResizeObserver === 'function'
    ? new ResizeObserver(resize)
    : null;

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function animate() {
    animationFrame = window.requestAnimationFrame(animate);
    if (cameraTransition) {
      const progress = Math.min((performance.now() - cameraTransition.startedAt) / 520, 1);
      const eased = 1 - (1 - progress) ** 3;
      camera.position.lerpVectors(cameraTransition.from, cameraTransition.to, eased);
      if (progress >= 1) cameraTransition = null;
    }
    controls.update();
    renderer.render(scene, camera);
  }

  resize();
  resizeObserver?.observe(canvas);
  animate();

  return {
    setColor(color) {
      model.bodyMaterial?.color.set(color);
    },
    setView(view) {
      const position = CAMERA_VIEWS[view];
      if (!position) return;
      cameraTransition = {
        from: camera.position.clone(),
        to: new THREE.Vector3(...position),
        startedAt: performance.now(),
      };
      controls.target.set(0, 0.78, 0);
    },
    destroy() {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      controls.dispose();
      model.geometries.forEach((geometry) => geometry.dispose());
      model.materials.forEach((material) => material.dispose());
      floor.geometry.dispose();
      floor.material.dispose();
      renderer.dispose();
    },
  };
}

/**
 * Подключает фото- и 3D-вкладки, управление цветом и плавные ракурсы камеры.
 * @param {HTMLElement} container
 * @param {Object} car
 * @returns {() => void}
 */
export function initCar3DViewer(container, car) {
  const root = container?.querySelector('[data-car-media-viewer]');
  if (!root) return () => {};

  const galleryCleanup = initCarGallery(root);
  const canvas = root.querySelector('[data-car-3d-canvas]');
  const angleImages = getAngleImages(car);
  let threeScene = null;
  let sceneLoadPromise = null;
  let isDisposed = false;
  let activeImageIndex = 0;

  function handleClick(event) {
    const tab = event.target.closest('[data-car-media-tab]');
    if (tab) {
      const selected = tab.dataset.carMediaTab;
      root.querySelectorAll('[data-car-media-tab]').forEach((button) => {
        const isActive = button === tab;
        button.classList.toggle('tab-active', isActive);
        button.setAttribute('aria-selected', String(isActive));
      });
      root.querySelectorAll('[data-car-media-panel]').forEach((panel) => {
        panel.classList.toggle('hidden', panel.dataset.carMediaPanel !== selected);
      });
      if (selected === '3d' && canvas && !threeScene) {
        if (!sceneLoadPromise) {
          sceneLoadPromise = mountThreeScene(canvas, root, car)
            .then((scene) => {
              if (isDisposed) scene.destroy();
              else threeScene = scene;
            })
            .finally(() => {
              sceneLoadPromise = null;
            });
        }
      }
      return;
    }

    const colorButton = event.target.closest('[data-car-body-color]');
    if (colorButton) {
      root.querySelectorAll('[data-car-body-color]').forEach((button) => {
        const isActive = button === colorButton;
        button.classList.toggle('border-primary', isActive);
        button.classList.toggle('ring-2', isActive);
        button.classList.toggle('ring-primary/20', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      });
      threeScene?.setColor(colorButton.dataset.carBodyColor);
      return;
    }

    const viewButton = event.target.closest('[data-car-camera-view]');
    if (viewButton) {
      threeScene?.setView(viewButton.dataset.carCameraView);
      return;
    }

    const imageButton = event.target.closest('[data-car-angle-image]');
    if (imageButton) {
      activeImageIndex = Number(imageButton.dataset.carAngleImage);
      const selectedImage = angleImages[activeImageIndex];
      const mainImage = root.querySelector('[data-car-angle-preview]');
      if (selectedImage && mainImage) {
        mainImage.classList.add('opacity-0');
        window.setTimeout(() => {
          mainImage.src = selectedImage.url;
          mainImage.alt = selectedImage.label;
          mainImage.classList.remove('opacity-0');
        }, 120);
      }
      root.querySelectorAll('[data-car-angle-image]').forEach((button) => {
        const isActive = button === imageButton;
        button.classList.toggle('border-primary', isActive);
        button.classList.toggle('border-transparent', !isActive);
        button.setAttribute('aria-pressed', String(isActive));
      });
    }
  }

  root.addEventListener('click', handleClick);
  return () => {
    isDisposed = true;
    root.removeEventListener('click', handleClick);
    galleryCleanup();
    threeScene?.destroy();
  };
}

export default Car3DViewer;
