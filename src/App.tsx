import { useRef, useState, useEffect } from "react";
import EmptyScene from "./EmptyScene"
import { CoordinateElement3DComponent } from "./3d/CoordinateElement3D";
import * as THREE from 'three';
import { onMeshCreate, onMeshDelete, onMeshOperation, onMeshVisibleChange } from "./apis/mesh";
import { onLoadingTrigger } from "./apis/loading";
import { LiquidMask } from './LoadingMask';
import { MessageEventRegister } from "./apis/MessageEventRegister";
import { ConfigProvider } from "antd";
import { TablePanel } from "./tables/TablePanel";

function App() {
  const root = useRef<THREE.Object3D>(null);
  const [origin, setOrigin] = useState<unknown>(null);
  const [loading, setLoading] = useState<boolean>(false);
  // const [panelOpened, setPanelOpened] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    setOrigin(
      <CoordinateElement3DComponent
          uuid="root"
          position={new THREE.Vector3(0, 0, 0)}
          orientation={new THREE.Quaternion(-0.7071068, 0, 0, 0.7071068)}
          isHitTestVisible={true}
          scalar={10}
          key="root"
          ref={root}
      />
    );
  }, []);

  useEffect(()=>{
    const register = new MessageEventRegister();
    register.registEvent(onMeshCreate(root as React.RefObject<THREE.Object3D>));
    register.registEvent(onMeshDelete(root as React.RefObject<THREE.Object3D>));
    register.registEvent(onMeshVisibleChange());
    register.registEvent(onLoadingTrigger(setLoading));
    register.registEvent(onMeshOperation());
    register.onListenEvent();
    return () => {
      register.removeListen();
    }
  }, []);


  return (
  <ConfigProvider
    theme={{
      components: {
        Progress: {
          circleTextColor: 'rgba(255, 255, 255, 0.18)'
        },
      },
    }}
  >
    <div style={{height: '100vh', width: '100vw', overflow: 'hidden', display: 'block'}} ref={containerRef}>
      <EmptyScene children={origin}/>
      { loading && <LiquidMask/>}
      <TablePanel root={root as React.RefObject<THREE.Object3D>}/>
    </div>
  </ConfigProvider>
  )
}

export default App
