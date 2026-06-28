import UIElementBase3D from '../3d/UIElementBase3D';
import * as THREE from 'three';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js';
import {Line2} from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { MeshBVH } from 'three-mesh-bvh';
import { Sketch } from './sketch';

export class Plane {
    public origin: [number, number, number] = [0, 0, 0];
    public xaxis: [number, number, number] = [1, 0, 0];
    public yaxis: [number, number, number] = [0, 1, 0];
    constructor(origin? : [number, number, number], xaxis? : [number, number, number], yaxis? : [number, number, number]) {
        this.origin = origin ?? [0, 0, 0];
        this.xaxis = xaxis ?? [1, 0, 0];
        this.yaxis = yaxis ?? [0, 1, 0];
        const xnorm =  Math.sqrt(this.xaxis[0] * this.xaxis[0] + this.xaxis[1] * this.xaxis[1] + this.xaxis[2] * this.xaxis[2]);
        const ynorm =  Math.sqrt(this.yaxis[0] * this.yaxis[0] + this.yaxis[1] * this.yaxis[1] + this.yaxis[2] * this.yaxis[2]);
        this.xaxis = [this.xaxis[0] / xnorm, this.xaxis[1] / xnorm, this.xaxis[2] / xnorm];
        this.yaxis = [this.yaxis[0] / ynorm, this.yaxis[1] / ynorm, this.yaxis[2] / ynorm];
    }
    map3d(x: number, y: number) : [number, number, number] {
        return [
            this.origin[0] + this.xaxis[0] * x + this.yaxis[0] * y,
            this.origin[1] + this.xaxis[1] * x + this.yaxis[1] * y,
            this.origin[2] + this.xaxis[2] * x + this.yaxis[2] * y
        ];
    }
    normal(): [number, number, number] {
        const normal_vec : [number, number, number]= [
            this.xaxis[1] * this.yaxis[2] - this.xaxis[2] * this.yaxis[1], 
            this.xaxis[2] * this.yaxis[0] - this.xaxis[0] * this.yaxis[2],
            this.xaxis[0] * this.yaxis[1] - this.xaxis[1] * this.yaxis[0]
        ];
        return normal_vec;
    }
    size_projection(size: [number, number, number]): [number, number, number] {
        const zaxis = this.normal();
        return [
            Math.abs(size[0] * this.xaxis[0] + size[1] * this.xaxis[1] + size[2] * this.xaxis[2]),
            Math.abs(size[0] * this.yaxis[0] + size[1] * this.yaxis[1] + size[2] * this.yaxis[2]),
            Math.abs(size[0] * zaxis[0] + size[1] * zaxis[1] + size[2] * zaxis[2]),
        ];
    }
};

class GeometryElementBase2D extends UIElementBase3D {
    plane: Plane;
    static color: THREE.Color = new THREE.Color(0x0074f9);
    static color_highlight: THREE.Color = new THREE.Color(0x00c4ff);
    constructor(plane: Plane) { 
        super();
        this.plane = plane; 
    }
    dispose() {}
};

class PointElement2D extends GeometryElementBase2D {
    constructor(p: [number, number], plane: Plane) {
        super(plane);
        const p_3d = this.plane.map3d(p[0], p[1]);
        const box_size = this.plane.size_projection([0.3, 0.3, 0.01]);
        const geometry = new THREE.BoxGeometry(box_size[0], box_size[1], box_size[2]);
        const material = new THREE.MeshBasicMaterial({
            color: GeometryElementBase2D.color,
        });
        const rect = new THREE.Mesh(geometry, material);
        rect.position.set(p_3d[0], p_3d[1], p_3d[2]);
        geometry.boundsTree = new MeshBVH(geometry);
        rect.layers.set(1);
        rect.onBeforeRender = (renderer, scene, camera) => {
            void renderer; void scene;
            const distance = camera.position.distanceTo(rect.position);
            const scale = Math.min(distance * 0.075, 10);
            rect.scale.set(scale, scale, scale);
        };
        this.add(rect);
    }
    onHover(): void {
        ((this.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(GeometryElementBase2D.color_highlight);
    }
    onLeave(): void {
        ((this.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(GeometryElementBase2D.color);
    }
    dispose() {
        this.children.forEach(child => {
            if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
            if ((child as THREE.Mesh).material) ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).dispose();
        });
        this.clear();
        this.parent?.remove(this);
    }
}

type LineElement2DProps = {
    kind?: 'line';
    p1: [number, number];
    p2: [number, number];
}

class LineElement2D extends GeometryElementBase2D {
    constructor(props: LineElement2DProps, plane: Plane) {
        super(plane);
        const geometry = new LineGeometry();
        const p1_3d = this.plane.map3d(props.p1[0], props.p1[1]);
        const p2_3d = this.plane.map3d(props.p2[0], props.p2[1]);

        geometry.setPositions([
            ...p1_3d,
            ...p2_3d
        ]);
        const line = new Line2(geometry, new LineMaterial({
            resolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
            color: GeometryElementBase2D.color,
            linewidth: 2
        }));
        geometry.boundsTree = new MeshBVH(geometry);
        line.layers.set(1);
        this.add(line);
        this.add(new PointElement2D(props.p1, this.plane));
        this.add(new PointElement2D(props.p2, this.plane));
    }
    onHover(): void {
        ((this.children[0] as Line2).material as LineMaterial).color.set(GeometryElementBase2D.color_highlight);
    }
    onLeave(): void {
        ((this.children[0] as Line2).material as LineMaterial).color.set(GeometryElementBase2D.color);
    }
    dispose() {
        this.children.forEach(child => {
            if ((child as Line2).geometry) (child as Line2).geometry.dispose();
            if ((child as Line2).material) (child as Line2).material.dispose();
        });
        this.clear();
        this.parent?.remove(this);
    }
};

type CircleElement2DProps = {
    kind?: 'circle';
    ct: [number, number];
    radius: number;
};

class CircleElement2D extends GeometryElementBase2D {
    constructor(props: CircleElement2DProps, plane: Plane) {
        super(plane);
        const geometry = new LineSegmentsGeometry();
        const segments = Math.max(props.radius * 720, 36);
        const line_positions: number[] = [...this.plane.map3d(props.ct[0] + props.radius, props.ct[1])];
        for (let i = 0; i < Math.round(segments); i++) {
            const theta = 2 * Math.PI * i / Math.round(segments);
            const p = this.plane.map3d(props.ct[0] + props.radius * Math.cos(theta), props.ct[1] + props.radius * Math.sin(theta));
            line_positions.push(p[0], p[1], p[2], p[0], p[1], p[2]);
        }
        line_positions.push(...this.plane.map3d(props.ct[0] + props.radius, props.ct[1]));
        geometry.setPositions(line_positions);
        geometry.boundsTree = new MeshBVH(geometry);
        const circle = new LineSegments2(geometry, new LineMaterial({
            resolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
            color: GeometryElementBase2D.color,
            linewidth: 1
        }));
        circle.layers.set(1);
        this.add(circle);
        this.add(new PointElement2D(props.ct, this.plane));
    }
    onHover(): void {
        ((this.children[0] as LineSegments2).material as LineMaterial).color.set(GeometryElementBase2D.color_highlight);
    }
    onLeave(): void {
        ((this.children[0] as LineSegments2).material as LineMaterial).color.set(GeometryElementBase2D.color);
    }
    dispose() {
        this.children.forEach(child => {
            if ((child as LineSegments2).geometry) (child as LineSegments2).geometry.dispose();
            if ((child as LineSegments2).material) (child as LineSegments2).material.dispose();
        });
        this.clear();
        this.parent?.remove(this);
    }
};



export default class SketchElement3D extends UIElementBase3D {
    public visibility: number = 0;
    public parent_id?: string = "root";
    public plane: Plane;
    private sketch_solver: Sketch = new Sketch();
    private history: (() => void)[] = [];
    constructor(plane: Plane) { super(); this.plane = plane;}
    addChild(props: LineElement2DProps | CircleElement2DProps): void {
        switch (props.kind) {
            case 'line': {
                this.add(new LineElement2D(props, this.plane));
                this.history.push(this.sketch_solver.add_line(props.p1, props.p2));
                break;
            }
            case 'circle':
                this.add(new CircleElement2D(props, this.plane));
                this.history.push(this.sketch_solver.add_circle(props.ct, props.radius));
                break;
        }
    }
    dispose() {
        this.children.forEach((child) => {
            (child as GeometryElementBase2D).dispose();
        })
        this.parent?.remove(this);
    }
}