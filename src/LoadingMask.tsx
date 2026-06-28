import {LoadingOutlined} from '@ant-design/icons';
export function LiquidMask() {

    return (
    <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            zIndex: 999,
            transform: 'translate(-50%, -50%)',
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
        }}
    >
      <LoadingOutlined style={{ fontSize: 28, color: "rgba(255,255,255,0.2)" }}/>
    </div>
    );
};