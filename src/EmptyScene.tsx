import { useRef } from 'react';
import { CameraControls } from '@react-three/drei';
import CameraEntity from './control/CameraEntity';
import ViewerEntity from './ViewerEntity';
import {HomeOutlined} from '@ant-design/icons';
const EmptyScene = ({children}: {children: unknown}) => {
  const cameraControlsRef = useRef<CameraControls | null>(null);
  return (
    <div style={{width: '100%', height: '100%', position: 'relative'}}>
      <div
        style={{
          left: 0,
          width: '97vw',
          height: '9vh',
          display: 'flex',
          alignItems: 'center',
          paddingTop: '3vh',
          paddingLeft: '2vw',
          zIndex: 2,
          position: 'absolute'
        }}
      >
        <button
          onClick={() => {
            cameraControlsRef.current?.reset(true);
            cameraControlsRef.current?.setPosition(100, 100, -100);
          }}
          style={{
            background: 'transparent',
            border: 'none',
            boxShadow: 'none',
            position: 'absolute',
            top: '0vh',
            cursor: 'pointer',
            padding: '8px',
            paddingTop: '3vh',
          }}
          aria-label="Home"
        >
          <HomeOutlined style={{ fontSize: 20, color: "#aaa" }}/>
        </button>
        <div style={{ width: '90%' }} />
        <CameraEntity cameraControlsRef={cameraControlsRef as React.RefObject<CameraControls>} />
      </div>

      <ViewerEntity cameraControlsRef={cameraControlsRef as React.RefObject<CameraControls>} children={children}/>
    </div>
  );
};

export default EmptyScene;
