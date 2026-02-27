import * as THREE from 'three';

export class IslandScene {
  constructor() {
    this.group = new THREE.Group();
    this.meshes = [];
  }

  addTo(scene) {
    this.createOcean();
    this.createIsland();
    this.createPalmTree(-3, 0, 2);
    this.createPalmTree(2.5, 0, -2);
    scene.add(this.group);
  }

  removeFrom(scene) {
    scene.remove(this.group);
    this.group.clear();
    this.meshes = [];
  }

  createOcean() {
    const geo = new THREE.CircleGeometry(80, 64);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1e90ff,
      roughness: 0.8,
      metalness: 0.1,
    });
    const water = new THREE.Mesh(geo, mat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.5;
    water.receiveShadow = true;
    this.group.add(water);
    this.meshes.push(water);
  }

  createIsland() {
    const geo = new THREE.CircleGeometry(6, 32);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xdeb887,
      roughness: 0.9,
      metalness: 0,
    });
    const sand = new THREE.Mesh(geo, mat);
    sand.rotation.x = -Math.PI / 2;
    sand.position.y = 0;
    sand.receiveShadow = true;
    sand.castShadow = true;
    this.group.add(sand);
    this.meshes.push(sand);
  }

  createPalmTree(x, y, z) {
    const tree = new THREE.Group();

    const trunkGeo = new THREE.CylinderGeometry(0.25, 0.4, 3, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.9 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    const leaves = new THREE.Group();
    const leafGeo = new THREE.SphereGeometry(0.15, 6, 6);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 0.8 });

    for (let i = 0; i < 8; i++) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      const angle = (i / 8) * Math.PI * 2;
      leaf.position.set(Math.cos(angle) * 0.5, 0, Math.sin(angle) * 0.5);
      leaf.scale.set(1, 2, 0.3);
      leaves.add(leaf);
    }
    leaves.position.y = 3.2;
    leaves.scale.set(1.8, 1, 1.8);
    tree.add(leaves);

    tree.position.set(x, y, z);
    this.group.add(tree);
    this.meshes.push(trunk, ...leaves.children);
  }
}
