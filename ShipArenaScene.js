import * as THREE from 'three';

const BOAT_COLORS = [0x2ecc71, 0xf1c40f, 0x3498db, 0xe74c3c];
const PLAYER_SHIP_COLOR = 0x8b4513;

export class ShipArenaScene {
  constructor(options = {}) {
    this.camera = options.camera;
    this.onBackToIsland = options.onBackToIsland || (() => {});
    this.onEnemyCountUpdate = options.onEnemyCountUpdate || (() => {});

    this.group = new THREE.Group();
    this.enemyBoats = [];
    this.allEnemyBoats = [];
    this.projectiles = [];
    this.explosions = [];
    this.weapon = 'sword';

    this.playerShipHealth = 100;
    this.playerHealth = 100;
    this.playerPosition = new THREE.Vector3(0, 2, 0);
    this.playerShipPosition = new THREE.Vector3(0, 0, 0);
    this.keys = { w: false, a: false, s: false, d: false };
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(0, 0);

    this.swordRange = 4;
    this.swordDamage = 34;
    this.rocketDamage = 50;
    this.bombDamage = 80;
    this.bombRadius = 8;
    this.respawnTime = 0;
  }

  addTo(scene) {
    this.createOcean();
    this.createPlayerShip();
    this.createEnemyBoats();
    this.setupHotbar();
    scene.add(this.group);
    this.onEnemyCountUpdate(this.enemyBoats.length);
  }

  removeFrom(scene) {
    scene.remove(this.group);
    this.group.clear();
    this.enemyBoats = [];
    this.allEnemyBoats = [];
    this.projectiles = [];
    this.explosions = [];
    this.detachHotbar();
  }

  setupHotbar() {
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((slot) => {
      slot.addEventListener('click', () => {
        slots.forEach((s) => s.classList.remove('selected'));
        slot.classList.add('selected');
        this.weapon = slot.dataset.weapon;
      });
    });
  }

  detachHotbar() {
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((slot) => {
      const clone = slot.cloneNode(true);
      slot.parentNode.replaceChild(clone, slot);
    });
  }

  reset() {
    this.playerShipHealth = 100;
    this.playerHealth = 100;
    this.playerPosition.set(0, 2, 0);
    this.playerShipPosition.set(0, 0, 0);
    this.projectiles = [];
    this.explosions = [];
    this.respawnTime = 0;

    this.allEnemyBoats.forEach((b) => {
      b.visible = true;
      b.userData.health = 100;
      b.position.copy(b.userData.startPosition);
    });
    this.enemyBoats = [...this.allEnemyBoats];
    this.onEnemyCountUpdate(this.enemyBoats.length);
  }

  createOcean() {
    const geo = new THREE.PlaneGeometry(200, 200, 1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x1e90ff,
      roughness: 0.8,
      metalness: 0.1,
    });
    const water = new THREE.Mesh(geo, mat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.5;
    this.group.add(water);
  }

  createPlayerShip() {
    const ship = new THREE.Group();

    const hullGeo = new THREE.BoxGeometry(12, 3, 4);
    const hullMat = new THREE.MeshStandardMaterial({
      color: PLAYER_SHIP_COLOR,
      roughness: 0.8,
      metalness: 0.1,
    });
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.y = 1.5;
    hull.castShadow = true;
    hull.receiveShadow = true;
    ship.add(hull);

    const deckGeo = new THREE.BoxGeometry(10, 0.4, 3);
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x654321, roughness: 0.9 });
    const deck = new THREE.Mesh(deckGeo, deckMat);
    deck.position.y = 3.2;
    ship.add(deck);

    const mastGeo = new THREE.CylinderGeometry(0.2, 0.25, 8, 8);
    const mastMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
    const mast = new THREE.Mesh(mastGeo, mastMat);
    mast.position.set(0, 7.2, 0);
    ship.add(mast);

    ship.userData.isPlayerShip = true;
    ship.userData.health = 100;
    this.group.add(ship);
    this.playerShipMesh = ship;
  }

  createEnemyBoats() {
    const positions = [
      new THREE.Vector3(-35, 0, -35),
      new THREE.Vector3(35, 0, -35),
      new THREE.Vector3(-35, 0, 35),
      new THREE.Vector3(35, 0, 35),
    ];

    positions.forEach((pos, i) => {
      const boat = this.createSmallBoat(BOAT_COLORS[i]);
      boat.position.copy(pos);
      boat.userData.startPosition = pos.clone();
      boat.userData.health = 100;
      boat.userData.color = BOAT_COLORS[i];
      this.group.add(boat);
      this.enemyBoats.push(boat);
      this.allEnemyBoats.push(boat);
    });
  }

  createSmallBoat(color) {
    const boat = new THREE.Group();
    const hullGeo = new THREE.BoxGeometry(4, 1.2, 2);
    const hullMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.8,
      metalness: 0.1,
    });
    const hull = new THREE.Mesh(hullGeo, hullMat);
    hull.position.y = 0.6;
    boat.add(hull);
    boat.userData.health = 100;
    return boat;
  }

  onKeyDown(e) {
    const k = e.key.toLowerCase();
    if (k === 'w') this.keys.w = true;
    if (k === 'a') this.keys.a = true;
    if (k === 's') this.keys.s = true;
    if (k === 'd') this.keys.d = true;
  }

  onKeyUp(e) {
    const k = e.key.toLowerCase();
    if (k === 'w') this.keys.w = false;
    if (k === 'a') this.keys.a = false;
    if (k === 's') this.keys.s = false;
    if (k === 'd') this.keys.d = false;
  }

  onClick(e) {
    if (this.respawnTime > 0) return;

    if (this.weapon === 'sword') {
      this.useSword();
    } else if (this.weapon === 'rocket') {
      this.fireRocket();
    } else if (this.weapon === 'bomb') {
      this.throwBomb();
    }
  }

  getAimDirection() {
    const dir = new THREE.Vector3(0, 0, -1);
    if (this.camera) this.camera.getWorldDirection(dir);
    return dir.normalize();
  }

  getAimOrigin() {
    const origin = new THREE.Vector3();
    if (this.camera) this.camera.getWorldPosition(origin);
    return origin;
  }

  useSword() {
    const origin = this.getAimOrigin();
    const direction = this.getAimDirection();
    this.raycaster.set(origin, direction);
    const all = [...this.enemyBoats, this.playerShipMesh];
    const hits = this.raycaster.intersectObjects(all, true);

    for (const hit of hits) {
      let obj = hit.object;
      while (obj.parent && obj.parent !== this.group && obj.userData.health === undefined && !obj.userData.isPlayerShip)
        obj = obj.parent;
      if (obj.userData.isPlayerShip) continue;
      if (obj.userData.health !== undefined && hit.distance <= this.swordRange + 10) {
        obj.userData.health -= this.swordDamage;
        if (obj.userData.health <= 0) this.destroyBoat(obj);
        break;
      }
    }
  }

  fireRocket() {
    const origin = this.getAimOrigin();
    const dir = this.getAimDirection();
    const geo = new THREE.SphereGeometry(0.3, 8, 8);
    const mat = new THREE.MeshStandardMaterial({ color: 0xff6600 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(origin);
    this.group.add(mesh);
    this.projectiles.push({
      mesh,
      velocity: dir.clone().multiplyScalar(25),
      damage: this.rocketDamage,
      isRocket: true,
    });
  }

  throwBomb() {
    const origin = this.getAimOrigin();
    const dir = this.getAimDirection().clone().add(new THREE.Vector3(0, 0.25, 0)).normalize();
    const geo = new THREE.SphereGeometry(0.5, 8, 8);
    const mat = new THREE.MeshStandardMaterial({ color: 0x333 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(origin);
    this.group.add(mesh);
    this.projectiles.push({
      mesh,
      velocity: dir.clone().multiplyScalar(12),
      damage: this.bombDamage,
      radius: this.bombRadius,
      isBomb: true,
      timer: 1.2,
    });
  }

  destroyBoat(boat) {
    boat.visible = false;
    boat.userData.health = 0;
    const idx = this.enemyBoats.indexOf(boat);
    if (idx >= 0) this.enemyBoats.splice(idx, 1);
    this.onEnemyCountUpdate(this.enemyBoats.length);
  }

  damageAtPoint(point, damage, radius) {
    const isBomb = radius > 0;
    const r = Math.max(radius, 2);
    this.enemyBoats.forEach((boat) => {
      if (!boat.visible) return;
      const boatPos = new THREE.Vector3();
      boat.getWorldPosition(boatPos);
      const dist = point.distanceTo(boatPos);
      if (dist <= r) {
        const d = isBomb ? damage * (1 - (dist / r) * 0.5) : damage;
        boat.userData.health -= d;
        if (boat.userData.health <= 0) this.destroyBoat(boat);
      }
    });

    const playerShipPos = new THREE.Vector3();
    this.playerShipMesh.getWorldPosition(playerShipPos);
    if (point.distanceTo(playerShipPos) <= r) {
      this.playerShipHealth -= isBomb ? damage * 0.7 : damage * 0.5;
      if (this.playerShipHealth <= 0) {
        this.onBackToIsland();
      }
    }

    if (this.camera) {
      const playerWorld = new THREE.Vector3();
      this.camera.getWorldPosition(playerWorld);
      if (point.distanceTo(playerWorld) <= r) {
        this.playerHealth -= isBomb ? damage * 0.6 : damage * 0.5;
        if (this.playerHealth <= 0) {
          this.respawnTime = 2;
          this.playerHealth = 100;
          this.playerPosition.set(0, 2, 0);
        }
      }
    }
  }

  update(dt) {
    if (this.respawnTime > 0) {
      this.respawnTime -= dt;
      return;
    }

    const moveSpeed = 8 * dt;
    if (this.keys.w) this.playerShipPosition.z -= moveSpeed;
    if (this.keys.s) this.playerShipPosition.z += moveSpeed;
    if (this.keys.a) this.playerShipPosition.x -= moveSpeed;
    if (this.keys.d) this.playerShipPosition.x += moveSpeed;

    this.playerShipMesh.position.copy(this.playerShipPosition);

    this.enemyBoats.forEach((boat) => {
      const center = new THREE.Vector3(0, 0, 0);
      const dir = center.clone().sub(boat.position).normalize();
      boat.position.addScaledVector(dir, 3 * dt);
    });

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.mesh.position.addScaledVector(p.velocity, dt);
      p.velocity.y -= 15 * dt;

      if (p.isBomb) {
        p.timer -= dt;
        if (p.timer <= 0) {
          this.damageAtPoint(p.mesh.position.clone(), p.damage, p.radius);
          this.spawnExplosion(p.mesh.position);
          this.group.remove(p.mesh);
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      const hit = this.checkProjectileHit(p);
      if (hit === 'target') {
        this.damageAtPoint(p.mesh.position.clone(), p.damage, 0);
        this.spawnExplosion(p.mesh.position);
        this.group.remove(p.mesh);
        this.projectiles.splice(i, 1);
      } else if (hit === 'out') {
        this.group.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    this.explosions.forEach((ex) => {
      ex.timer -= dt;
      ex.mesh.scale.setScalar(1 + (1 - ex.timer) * 2);
      ex.mesh.material.opacity = ex.timer;
    });
    this.explosions = this.explosions.filter((ex) => {
      if (ex.timer <= 0) {
        this.group.remove(ex.mesh);
        return false;
      }
      return true;
    });
  }

  checkProjectileHit(proj) {
    const pos = new THREE.Vector3();
    proj.mesh.getWorldPosition(pos);
    if (pos.length() > 80 || pos.y < -5) return 'out';
    for (const boat of this.enemyBoats) {
      if (!boat.visible) continue;
      const box = new THREE.Box3().setFromObject(boat);
      box.expandByScalar(1);
      if (box.containsPoint(pos)) return 'target';
    }
    const box = new THREE.Box3().setFromObject(this.playerShipMesh);
    box.expandByScalar(1);
    if (box.containsPoint(pos)) return 'target';
    return null;
  }

  spawnExplosion(pos) {
    const geo = new THREE.SphereGeometry(1, 16, 16);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff6600,
      transparent: true,
      opacity: 0.8,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    this.group.add(mesh);
    this.explosions.push({ mesh, timer: 0.4 });
  }
}
