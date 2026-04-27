import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ARScene, GeometryType, LightType } from '../types';

interface ScenePreviewProps {
  scene: ARScene | null;
}

export const ScenePreview: React.FC<ScenePreviewProps> = ({ scene }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const objectsGroupRef = useRef<THREE.Group | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const keysRef = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize scene
    const threeScene = new THREE.Scene();
    threeScene.background = new THREE.Color('#08090a');
    sceneRef.current = threeScene;

    // Initialize camera
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      2000
    );
    camera.position.set(10, 10, 10);
    cameraRef.current = camera;

    // Initialize renderer
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.touchAction = 'none';
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Permanent Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    threeScene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
    threeScene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(10, 20, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    threeScene.add(sun);

    // Grid helper
    const grid = new THREE.GridHelper(60, 60, 0x3b82f6, 0x1e293b);
    grid.position.y = -0.01;
    threeScene.add(grid);

    // Group for dynamic objects
    const objectsGroup = new THREE.Group();
    threeScene.add(objectsGroup);
    objectsGroupRef.current = objectsGroup;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = true; 
    controlsRef.current = controls;

    // Keyboard handlers for movement
    const handleKeyDown = (e: KeyboardEvent) => { keysRef.current[e.key.toLowerCase()] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Resize handler
    const resizeObserver = new ResizeObserver(() => {
      if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    });
    resizeObserver.observe(containerRef.current);

    // Movement constants
    const moveSpeed = 0.3;
    const tempVec = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();

    // Animation loop
    let frameId: number;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      
      if (cameraRef.current && controlsRef.current) {
        const keys = keysRef.current;
        const hasMovement = keys['w'] || keys['s'] || keys['a'] || keys['d'] || keys['q'] || keys['e'];
        
        if (hasMovement) {
          cameraRef.current.getWorldDirection(forward);
          forward.y = 0;
          forward.normalize();
          
          right.crossVectors(forward, cameraRef.current.up).normalize();

          if (keys['w']) tempVec.add(forward);
          if (keys['s']) tempVec.sub(forward);
          if (keys['a']) tempVec.sub(right);
          if (keys['d']) tempVec.add(right);
          if (keys['q']) tempVec.y -= 1;
          if (keys['e']) tempVec.y += 1;

          if (tempVec.length() > 0) {
            tempVec.normalize().multiplyScalar(moveSpeed);
            cameraRef.current.position.add(tempVec);
            controlsRef.current.target.add(tempVec);
            tempVec.set(0, 0, 0);
          }
        }
        
        controlsRef.current.update();
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(frameId);
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (!scene || !sceneRef.current || !objectsGroupRef.current) return;

    const threeScene = sceneRef.current;
    const objectsGroup = objectsGroupRef.current;

    // Set background
    threeScene.background = new THREE.Color(scene.environment.backgroundColor || '#08090a');

    // Clear previous objects
    while(objectsGroup.children.length > 0){ 
      const child = objectsGroup.children[0];
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose());
        } else {
          child.material.dispose();
        }
      }
      objectsGroup.remove(child); 
    }

    // Add objects from data
    scene.objects.forEach(obj => {
      let geo;
      switch (obj.type) {
        case GeometryType.BOX: geo = new THREE.BoxGeometry(obj.scale.x, obj.scale.y, obj.scale.z); break;
        case GeometryType.SPHERE: geo = new THREE.SphereGeometry(obj.scale.x / 2, 32, 32); break;
        case GeometryType.CYLINDER: geo = new THREE.CylinderGeometry(obj.scale.x / 2, obj.scale.x / 2, obj.scale.y, 32); break;
        case GeometryType.PLANE: geo = new THREE.PlaneGeometry(obj.scale.x, obj.scale.y); break;
        case GeometryType.CONE: geo = new THREE.ConeGeometry(obj.scale.x / 2, obj.scale.y, 32); break;
        case GeometryType.TORUS: geo = new THREE.TorusGeometry(obj.scale.x / 2, obj.scale.y / 4, 16, 100); break;
        default: geo = new THREE.BoxGeometry(1, 1, 1);
      }

      const mat = new THREE.MeshStandardMaterial({
        color: obj.material.color || '#888888',
        roughness: obj.material.roughness !== undefined ? obj.material.roughness : 0.5,
        metalness: obj.material.metalness !== undefined ? obj.material.metalness : 0.2,
        transparent: obj.material.transparent ?? false,
        opacity: obj.material.opacity ?? 1,
        side: THREE.DoubleSide,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(obj.position.x, obj.position.y, obj.position.z);
      mesh.rotation.set(
        obj.rotation.x * Math.PI / 180,
        obj.rotation.y * Math.PI / 180,
        obj.rotation.z * Math.PI / 180
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      objectsGroup.add(mesh);
    });

    // Auto-focus camera and update controls target
    if (objectsGroup.children.length > 0) {
      const box = new THREE.Box3().setFromObject(objectsGroup);
      const center = new THREE.Vector3();
      box.getCenter(center);
      const size = new THREE.Vector3();
      box.getSize(size);
      
      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = cameraRef.current?.fov || 75;
      let cameraDistance = Math.abs(maxDim / 2 / Math.tan(fov * Math.PI / 360));
      cameraDistance = Math.max(cameraDistance * 3.0, 15); 

      if (cameraRef.current && controlsRef.current) {
        // Position camera at an angle
        cameraRef.current.position.set(
          center.x + cameraDistance * 0.8, 
          center.y + cameraDistance * 0.8, 
          center.z + cameraDistance * 0.8
        );
        
        controlsRef.current.target.copy(center);
        cameraRef.current.lookAt(center);
        controlsRef.current.update();
      }
    }
    
    console.log(`[ScenePreview] Rendered ${scene.objects.length} objects.`);

  }, [scene]);

  return <div id="scene-container" ref={containerRef} className="w-full h-full min-h-[400px] cursor-move outline-none" />;
};
