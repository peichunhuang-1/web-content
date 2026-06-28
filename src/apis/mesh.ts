import { MeshUIElement3D } from "../3d/MeshUIElement3D";
import * as THREE from 'three';
import TrieSearch from 'trie-search';

type MeshResponseData = {
  url: string;
  points: [number, number, number][];
  vertices: {
    [key: string]: number;
  };
  edges: {
    [key: string]: number[];
  };
  faces: {
    [key: string]: [number, number, number][];
  };
};

type MeshUIElement3DData = {
  url: string;
  mesh: MeshUIElement3D;
};

const meshStorage  = new TrieSearch<MeshUIElement3DData>('url');

const ResToProps = (res: MeshResponseData) => {
  const pts = res.points.map(([x, y, z]: number[]) => ({ x, y, z }));
  const edges = Object.values(res.edges);
  const faces = Object.values(res.faces).map((face) =>
  ( { triangles: Object.values(face) })
  );
  const vertices = Object.values(res.vertices);
  return (
    {
      url: res.url,
      points: pts,
      edges: edges,
      faces: faces,
      vertices: vertices
    }
  );
};

export function onMeshCreate(root: React.RefObject<THREE.Object3D>) {
  return (e: MessageEvent)=>{
    if (e.data?.type === 'mesh:create') {
      const response: MeshResponseData = e.data.response;
      const mesh = new MeshUIElement3D(ResToProps(response));
      meshStorage.add( { url: response.url, mesh: mesh });
      root.current?.add(mesh);
    }
  };
}

export function onMeshOperation(/*root: React.RefObject<THREE.Object3D>*/) {
  return (e: MessageEvent)=>{
    switch (e.data.type) {
      case '':
        break;
      default: 
        break;
    }
  };
}

export function onMeshVisibleChange() {
  return (e: MessageEvent)=>{
    if (e.data?.type === 'mesh:change-visibility') {
      const visibility: number = e.data.visibility;
      const url: string = e.data.url;
      const meshes = meshStorage.search(url);
      meshes.map((mesh) => {
        mesh.mesh.setVisibility(visibility);
      });
    }
  };
}

export function onMeshDelete(root: React.RefObject<THREE.Object3D>) {
  return (e: MessageEvent)=>{
    if (e.data?.type === 'mesh:delete') {
      const url: string = e.data.url;
      const meshes = meshStorage.search(url);
      meshes.map((mesh) => {
        root.current?.remove(mesh.mesh);
      });
      meshStorage.remove(url);
    }
  };
}