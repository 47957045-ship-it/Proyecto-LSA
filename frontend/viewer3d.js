let scene, camera, renderer, mixer, clock, currentModel;
let animationQueue = [];
let isPlayingQueue = false;

function initViewer3D() {
  const container = document.getElementById("viewer3d");
  if (!container) return;

  const width = container.clientWidth || 400;
  const height = container.clientHeight || 300;

  // ------------------------------
  // ESCENA + FONDO TRANSPARENTE
  // ------------------------------
  scene = new THREE.Scene();
  scene.background = null; // transparente

  // ------------------------------
  // CÁMARA
  // ------------------------------
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 1.5, 3);

  // ------------------------------
  // RENDERER CON ALPHA
  // ------------------------------
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.outputEncoding = THREE.sRGBEncoding;
  container.appendChild(renderer.domElement);

  // ------------------------------
  // ILUMINACIÓN SUAVE / GLOSS
  // ------------------------------
  const ambientLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
  dirLight.position.set(3, 10, 5);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // Light helper sutil de relleno azul/neón
  const fillLight = new THREE.DirectionalLight(0x54ffe7, 0.25); // cyan glow
  fillLight.position.set(-5, 5, 5);
  scene.add(fillLight);

  clock = new THREE.Clock();
  animate();
}

// ------------------------------
// ANIMACIÓN
// ------------------------------
function animate() {
  requestAnimationFrame(animate);
  if (mixer && clock) mixer.update(clock.getDelta());
  renderer.render(scene, camera);
}

// ------------------------------
// FUNCIONES DE MODELO
// ------------------------------
function clearCurrentModel() {
  if (currentModel) {
    scene.remove(currentModel);
    currentModel.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose?.());
        else obj.material.dispose?.();
      }
    });
  }
  currentModel = null;
}

function playSingleAnimation(url, onFinish) {
  const loader = new THREE.GLTFLoader();
  clearCurrentModel();

  loader.load(
    url,
    gltf => {
      currentModel = gltf.scene;
      scene.add(currentModel);
      currentModel.position.set(0, 0, 0);

      if (mixer) {
        mixer.stopAllAction();
        mixer.uncacheRoot(mixer.getRoot());
      }

      mixer = new THREE.AnimationMixer(currentModel);
      mixer._listeners = {};

      mixer.addEventListener("finished", () => {
        if (typeof onFinish === "function") onFinish();
      });

      if (gltf.animations.length > 0) {
        const action = mixer.clipAction(gltf.animations[0]);
        action.setLoop(THREE.LoopOnce);
        action.clampWhenFinished = true;
        action.reset();
        action.play();
      } else {
        if (typeof onFinish === "function") onFinish();
      }
    },
    undefined,
    err => console.error("Error cargando GLB:", err)
  );
}

// ------------------------------
// COLA DE ANIMACIONES
// ------------------------------
function playAnimationQueue() {
  if (isPlayingQueue) return;
  isPlayingQueue = true;

  function next() {
    if (animationQueue.length === 0) {
      isPlayingQueue = false;
      return;
    }
    const url = animationQueue.shift();
    playSingleAnimation(url, next);
  }

  next();
}

// ------------------------------
// GLOBALES
// ------------------------------
window.reproducirFrase3D = lista => {
  animationQueue = [...lista];
  playAnimationQueue();
};

window.reproducirGLB = url => {
  playSingleAnimation(url);
};

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("viewer3d");
  if (container) {
    initViewer3D();
    window.addEventListener("resize", () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
  }
});
