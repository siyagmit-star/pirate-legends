import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { IslandScene } from './scenes/IslandScene.js';
import { ShipArenaScene } from './scenes/ShipArenaScene.js';

const canvas = document.getElementById('game-canvas');
const islandUI = document.getElementById('island-ui');
const shipUI = document.getElementById('ship-ui');
const hud = document.getElementById('hud');
const playBtn = document.getElementById('play-btn');

let scene, camera, renderer, controls;
let currentSceneName = 'island';
let islandScene, shipArenaScene;
let clock = new THREE.Clock();

function init() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xfff5e6, 0.9);
  sun.position.set(20, 30, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);
  camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
  camera.position.set(0, 8, 12);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 5;
  controls.maxDistance = 30;
  controls.maxPolarAngle = Math.PI / 2 - 0.1;

  islandScene = new IslandScene();
  islandScene.addTo(scene);

  shipArenaScene = new ShipArenaScene({
    camera,
    onBackToIsland: () => switchToScene('island'),
    onEnemyCountUpdate: (count) => {
      const el = document.getElementById('enemy-count');
      if (el) el.textContent = count;
    },
  });

  playBtn.addEventListener('click', () => switchToScene('ship'));

  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', (e) => {
    if (currentSceneName === 'ship') shipArenaScene.onKeyDown(e);
  });
  window.addEventListener('keyup', (e) => {
    if (currentSceneName === 'ship') shipArenaScene.onKeyUp(e);
  });
  canvas.addEventListener('click', (e) => {
    if (currentSceneName === 'ship') shipArenaScene.onClick(e);
  });

  animate();
}

function switchToScene(name) {
  if (name === currentSceneName) return;

  if (currentSceneName === 'island') {
    islandScene.removeFrom(scene);
  } else if (currentSceneName === 'ship') {
    shipArenaScene.removeFrom(scene);
  }

  currentSceneName = name;

  if (name === 'island') {
    islandScene.addTo(scene);
    islandUI.classList.remove('hidden');
    shipUI.classList.add('hidden');
    hud.classList.add('hidden');
    camera.position.set(0, 8, 12);
    controls.target.set(0, 0, 0);
  } else if (name === 'ship') {
    shipArenaScene.addTo(scene);
    islandUI.classList.add('hidden');
    shipUI.classList.remove('hidden');
    hud.classList.remove('hidden');
    shipArenaScene.reset();
    camera.position.set(0, 18, 28);
    controls.target.set(0, 0, 0);
  }
}

function onResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  if (currentSceneName === 'ship') {
    shipArenaScene.update(dt);
    controls.target.copy(shipArenaScene.playerShipPosition);
  }
  controls.update();
  renderer.render(scene, camera);
}

init();
