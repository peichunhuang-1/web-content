import * as THREE from 'three';
import UIElementBase3D from './UIElementBase3D';
import {LineSegments2} from 'three/examples/jsm/lines/LineSegments2.js'
import {LineSegmentsGeometry} from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { MeshBVH } from 'three-mesh-bvh';
import * as bsb from 'binary-search-bounds';

type Event = {
    url: string;
    type: string;
    ind: number;
};

interface VsCodeApi {
  postMessage: (message: Event) => void;
  getState: <T>() => T | undefined;
  setState: <T>(newState: T) => void;
};

declare function acquireVsCodeApi(): VsCodeApi;
const vscode = acquireVsCodeApi();
void vscode;
type point = {
    x: number;
    y: number;
    z: number;
};

type triangle = [number, number, number];

type edge = number[];

type face = {
    triangles: triangle[];
};

export interface MeshElement3DProps {
    url: string;
    points: point[];
    faces: face[];
    edges: edge[];
    vertices: number[];
}

class MeshUIElement3DEdges extends UIElementBase3D {
    wires?: LineSegmentsGeometry;
    url: string;
    static normalEdgeMaterial: LineMaterial = new LineMaterial({
        linewidth: 1.2,
        resolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
        vertexColors: true,
        polygonOffset: true,
        side: THREE.DoubleSide,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1
    });
    colors: number[] = [];
    index_colors: number[] = [];
    index_mapping: number[] = [];
    hovered_edges: number = -1;
    selected_edges: Set<number> = new Set();
    constructor(props: MeshElement3DProps) {
        super();
        this.url = props.url;
        const line_positions: number[] = [];
        let count = 0;
        const normalColor = new THREE.Color('#222');
        for (const edge of props.edges) {
            let p = props.points[edge[0]];
            line_positions.push(p.x, p.y, p.z);
            this.index_mapping.push(count);
            this.index_colors.push(this.colors.length);
            this.colors.push(normalColor.r, normalColor.g, normalColor.b);
            for (let i = 1; i < edge.length - 1; i++) {
                p = props.points[edge[i]];
                line_positions.push(p.x, p.y, p.z);
                line_positions.push(p.x, p.y, p.z);
                this.colors.push(normalColor.r, normalColor.g, normalColor.b);
                this.colors.push(normalColor.r, normalColor.g, normalColor.b);
            }
            count += edge.length - 1;
            p = props.points[edge[edge.length - 1]];
            line_positions.push(p.x, p.y, p.z);
            this.colors.push(normalColor.r, normalColor.g, normalColor.b);
        }
        this.index_mapping.push(count);
        this.index_colors.push(this.colors.length);
        this.wires = new LineSegmentsGeometry();
        this.wires.setPositions(line_positions);
        this.wires.boundsTree = new MeshBVH(this.wires);
        this.wires.setColors(this.colors);
        const line = new LineSegments2(this.wires, MeshUIElement3DEdges.normalEdgeMaterial);
        line.layers.set(1);
        this.add(line);
    }
    highlight(edgeIndex: number, highlightColor: THREE.Color) {
        this.hovered_edges = edgeIndex;
        const startIndex = this.index_colors[edgeIndex];
        const endIndex = this.index_colors[edgeIndex+1];
        for (let i = startIndex; i < endIndex; i +=3) {
            this.colors[i] = highlightColor.r;
            this.colors[i + 1] = highlightColor.g;
            this.colors[i + 2] = highlightColor.b;
        }
        this.wires?.setColors(this.colors);
    }
    dehighlight(edgeIndex: number) {
        if (edgeIndex < 0) {return;} 
        const normalColor = this.selected_edges.has(edgeIndex)? new THREE.Color('rgba(248, 234, 155, 1)') : new THREE.Color('#222');
        const startIndex = this.index_colors[edgeIndex];
        const endIndex = this.index_colors[edgeIndex+1];
        for (let i = startIndex; i < endIndex; i +=3) {
            this.colors[i] = normalColor.r;
            this.colors[i + 1] = normalColor.g;
            this.colors[i + 2] = normalColor.b;
        }
        this.wires?.setColors(this.colors);
    }
    onHover(intersect: THREE.Intersection<THREE.Object3D<THREE.Object3DEventMap>>) {
        const ind = bsb.le(this.index_mapping, intersect.faceIndex);
        const highlightColor = new THREE.Color('rgba(135, 206, 254, 1)');
        this.highlight(ind, highlightColor);
    }
    onClick(intersect: THREE.Intersection<THREE.Object3D<THREE.Object3DEventMap>>) {
        const ind = bsb.le(this.index_mapping, intersect.faceIndex);
        const highlightColor = new THREE.Color('rgba(248, 234, 155, 1)');
        if (this.selected_edges.has(ind)) {
            this.selected_edges.delete(ind);
            this.dehighlight(ind);
        }
        else {
            this.selected_edges.add(ind);
            this.highlight(ind, highlightColor);
        }
    }
    onReset() {
        this.selected_edges.forEach((edge) => {
            this.dehighlight(edge);
        });
        this.selected_edges.clear();
    }
    onLeave() {
        this.dehighlight(this.hovered_edges);
        this.hovered_edges = -1;
    }
    dispose() {
        this.wires?.dispose();
        this.parent?.remove(this);
    }
    setVisibility(visibility: number): void {
        this.children[0].layers.set(visibility);
    }
};

export class MeshUIElement3D extends UIElementBase3D {
    geometry: THREE.BufferGeometry;
    url: string;
    positionAttr?: THREE.Float32BufferAttribute;
    colorAttr?: THREE.Float32BufferAttribute;
    static normalFaceMaterial: THREE.MeshPhongMaterial = new THREE.MeshPhongMaterial({ 
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        vertexColors: true
    });
    index_colors: number[] = [];
    hovered_face: number = -1;
    index_mapping: number[] = [];
    selected_faces: Set<number> = new Set();

    constructor(props: MeshElement3DProps) {
        super();
        this.url = props.url;
        const positions: number[] = [];
        let count = 0;
        const normalColor = new THREE.Color("#ddd");
        const colors: number[] = [];
        for (const face of props.faces) {
            this.index_mapping.push(count);
            this.index_colors.push(colors.length);
            for (const tri of face.triangles) {
                const p1 = props.points[tri[0]];
                const p2 = props.points[tri[1]];
                const p3 = props.points[tri[2]];
                positions.push(p1.x, p1.y, p1.z);
                positions.push(p2.x, p2.y, p2.z);
                positions.push(p3.x, p3.y, p3.z);
                colors.push(normalColor.r, normalColor.g, normalColor.b);
                colors.push(normalColor.r, normalColor.g, normalColor.b);
                colors.push(normalColor.r, normalColor.g, normalColor.b);
            }
            count += face.triangles.length;
        }
        this.index_mapping.push(count);
        this.index_colors.push(colors.length);
        this.colorAttr = new THREE.Float32BufferAttribute(colors, 3);
        this.positionAttr = new THREE.Float32BufferAttribute(positions, 3);
        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', this.positionAttr);
        this.geometry.setAttribute('color', this.colorAttr);
        this.geometry.computeVertexNormals();
        // this.geometry.boundsTree = new MeshBVH(this.geometry);
        const mesh = new THREE.Mesh(this.geometry, MeshUIElement3D.normalFaceMaterial);
        mesh.layers.set(1);
        this.add(mesh);
        this.add(new MeshUIElement3DEdges(props));
    }
    highlight(faceIndex: number, highlightColor: THREE.Color) {
        if (!this.colorAttr) return;
        this.hovered_face = faceIndex;
        const startIndex = this.index_colors[faceIndex];
        const endIndex = this.index_colors[faceIndex+1];
        for (let i = startIndex; i < endIndex; i +=3) {
            this.colorAttr.array[i] = highlightColor.r;
            this.colorAttr.array[i + 1] = highlightColor.g;
            this.colorAttr.array[i + 2] = highlightColor.b;
        }
        this.colorAttr.needsUpdate = true;
    }
    dehighlight(faceIndex: number) {
        if (!this.colorAttr) return;
        const normalColor = this.selected_faces.has(faceIndex)? new THREE.Color('rgba(154, 253, 205, 1)') : new THREE.Color('#ddd');
        const startIndex = this.index_colors[faceIndex];
        const endIndex = this.index_colors[faceIndex+1];
        for (let i = startIndex; i < endIndex; i +=3) {
            this.colorAttr.array[i] = normalColor.r;
            this.colorAttr.array[i + 1] = normalColor.g;
            this.colorAttr.array[i + 2] = normalColor.b;
        }
        this.colorAttr.needsUpdate = true;
    }
    onHover(intersect: THREE.Intersection<THREE.Object3D<THREE.Object3DEventMap>>) {
        const ind = bsb.le(this.index_mapping, intersect.faceIndex);
        const highlightColor = new THREE.Color('rgba(135, 206, 254, 1)');
        this.highlight(ind, highlightColor);
    }
    onClick(intersect: THREE.Intersection<THREE.Object3D<THREE.Object3DEventMap>>) {
        const ind = bsb.le(this.index_mapping, intersect.faceIndex);
        const highlightColor = new THREE.Color('rgba(154, 253, 205, 1)');
        if (this.selected_faces.has(ind)) {
            this.selected_faces.delete(ind);
            this.dehighlight(ind);
        }
        else {
            this.selected_faces.add(ind);
            // vscode.postMessage({type: 'face:select', url: this.url, ind: ind});
            this.highlight(ind, highlightColor);
        }
    }
    onReset() {
        this.selected_faces.forEach((face) => {
            this.dehighlight(face);
        });
        this.selected_faces.clear();
        (this.children[1] as MeshUIElement3DEdges).onReset()
    }
    onLeave() {
        this.dehighlight(this.hovered_face);
        this.hovered_face = -1;
    }
    dispose() {
        this.geometry.dispose();
        this.parent?.remove(this);
    }
    setVisibility(visibility: number): void {
        this.children[0].layers.set(visibility);
        (this.children[1] as MeshUIElement3DEdges).setVisibility(visibility);
    }
}