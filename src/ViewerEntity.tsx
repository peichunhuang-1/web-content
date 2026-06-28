import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import UIElementBase3D from './3d/UIElementBase3D';
import { acceleratedRaycast } from 'three-mesh-bvh';

interface ViewContentProps {
    cameraControlsRef: React.RefObject<CameraControls>;
    children?: unknown;
}

const ViewerContent = function({cameraControlsRef, children}: ViewContentProps) {
    const mouse = useRef(new THREE.Vector2());
    THREE.Mesh.prototype.raycast = acceleratedRaycast;
    const raycaster = useRef(new THREE.Raycaster());
    const [intersectedObject, setIntersectedObject] = useState<UIElementBase3D | null>(null); void intersectedObject;
    const { camera, scene, gl } = useThree();
    useEffect(() => {
        let pointerDownTime: number | null = null;
        const handlePointerMove = (event: PointerEvent) => {
            const canvas = gl.domElement;
            const rect = canvas.getBoundingClientRect();
            const canvasWidth = rect.width;
            const canvasHeight = rect.height;
            const inside =
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;
            if (!inside) {
                mouse.current.x = -1;
                mouse.current.y = -1;
            } else {
                mouse.current.x = ((event.clientX - rect.left) / canvasWidth) * 2 - 1;
                mouse.current.y = -((event.clientY - rect.top) / canvasHeight) * 2 + 1;
            }
        };
        const handlePointLeave = (event: PointerEvent) => {
            void event;
            setIntersectedObject(
                prev => {
                    if (prev !== null) {
                        prev.onLeave();
                    }
                    return null;
                }
            );
        };
        const handlePointerDown = (event: PointerEvent) => {
            void event;
            pointerDownTime = performance.now();
        };
        const handlePointerUp = (event: PointerEvent) => {
            void event;
            if (pointerDownTime === null) return;
            const elapsed = performance.now() - pointerDownTime;
            pointerDownTime = null;
            const CLICK_THRESHOLD = 200;
            if (elapsed <= CLICK_THRESHOLD) {
                raycaster.current.setFromCamera(mouse.current, camera);
                const intersects = raycaster.current.intersectObjects(scene.children, true);
                if (intersects.length > 0 && mouse.current.x !== -1 && mouse.current.y !== -1) {
                    const obj = intersects[0].object.parent as UIElementBase3D;
                    obj.onClick(intersects[0]);
                }
            }
        };
        raycaster.current.params.Line2 = { threshold: 2 };
        raycaster.current.firstHitOnly = true;
        raycaster.current.layers.disable(0);
        raycaster.current.layers.enable(1);
        raycaster.current.layers.disable(2);
        cameraControlsRef.current?.camera.layers.enable(0);
        cameraControlsRef.current?.camera.layers.enable(1);
        cameraControlsRef.current?.camera.layers.disable(2);
        cameraControlsRef.current?.setPosition(100, 100, -100);
        if (cameraControlsRef.current) {
            cameraControlsRef.current.camera.near = 1;
            cameraControlsRef.current.camera.far = 1e6;
            camera.updateProjectionMatrix();
        }
        gl.domElement.addEventListener('pointermove', handlePointerMove);
        gl.domElement.addEventListener('pointerleave', handlePointLeave);
        gl.domElement.addEventListener('pointerdown', handlePointerDown);
        gl.domElement.addEventListener('pointerup', handlePointerUp);

        return () => {
            gl.domElement.removeEventListener('pointermove', handlePointerMove);
            gl.domElement.removeEventListener('pointermove', handlePointLeave);
            gl.domElement.removeEventListener('pointerdown', handlePointerDown);
            gl.domElement.removeEventListener('pointerup', handlePointerUp)
        };
    }, []);

    useFrame((_, delta) => {
        cameraControlsRef.current?.update(delta); 
        raycaster.current.setFromCamera(mouse.current, camera);
        const intersects = raycaster.current.intersectObjects(scene.children, true);
        if (intersects.length > 0 && mouse.current.x !== -1 && mouse.current.y !== -1) {
            setIntersectedObject(
                prev => {
                    if (prev !== null) {
                        prev.onLeave();
                    }
                    (intersects[0].object.parent as UIElementBase3D).onHover(intersects[0]);
                    return intersects[0].object.parent as UIElementBase3D;
                }
            );
        } else {
            setIntersectedObject(
                prev => {
                    if (prev !== null) {
                        prev.onLeave();
                    }
                    return null;
                }
            );
        }
    });

    return (
        <>
        <CameraControls ref={cameraControlsRef} />
        <ambientLight intensity={0.5} />
        {children}
        </>
    );
}

const ViewerEntity = function({ cameraControlsRef, children }: ViewContentProps) {
  return (
    <Canvas 
        style={{ 
            height: '100%', 
            width: '100%', 
            zIndex: 1, 
            background: `linear-gradient(to bottom,#1A1A1A,#3C3C3C)` 
        }}
        >
        <ViewerContent cameraControlsRef={cameraControlsRef} children={children} />
    </Canvas>
  );
};

export default ViewerEntity;