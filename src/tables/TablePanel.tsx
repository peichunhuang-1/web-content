import type { CSSProperties } from "react";
import { getDisplacementFilter } from "../glass/getDisplacementFilter";
import styles from "../glass/GlassElement.module.css";
import * as THREE from 'three';
import SketchElement3D, { Plane } from "../2d/SketchElement3D";
import { DrawCircleButton, DrawLineButton, NewSketchButton } from "./TabelPanelButton";

export function TablePanel({root} : {root: React.RefObject<THREE.Object3D>}) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const base = (window as any).__VSCODE_BASE__;
    const height = 350;
    const width = 45;
    const radius = 12;
    const blur = 2;
    const depth = 5;
    const strength = 15;
    const chromaticAberration = 2;
    const style: CSSProperties = {
        position: 'fixed',
        top: '100px',
        left: '10px',
        zIndex: 999,
        height: `${height}px`,
        width: `${width}px`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: 'hidden',
        borderRadius: `${radius}px`,
        padding: "10px 15px",
        gap: '5px',
        transition: 'all 0.41s cubic-bezier(0.175, 1.3, 0.32, 2.5)',
        backdropFilter: `blur(${blur / 2}px) url('${getDisplacementFilter({
            height,
            width,
            radius,
            depth,
            strength,
            chromaticAberration,
        })}') blur(${blur}px) brightness(1.1) saturate(1.5) `,
    };

    
    return (
        <div
            className={styles.box}
            style={style} 
            onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.transform = "scale(1.02)";
            }}
            onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.transform = "scale(1)";
            }}
            onClick={()=>{
                const sketch = new SketchElement3D(new Plane());
                root.current.add(sketch);
                sketch.addChild({kind: 'circle', ct: [0, 0], radius: 5});
            }}
            >
            <NewSketchButton/>
            <div style={{ width: "45px", height: "1px", backgroundColor: "rgba(255,255,255,0.3)" }} />
            <div style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "5px",
            }}>
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "5px",
                }}> 
                    <DrawLineButton/>
                    <DrawCircleButton/>
                    <img src={`${base}/icons/DrawRectangle1.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/DrawSpline.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/Fillet.png`} style={{ width: "20px", height: "20px" }}/>
                </div>
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "5px",
                }}>
                    <img src={`${base}/icons/DrawArc.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/DrawPolygon.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/DrawRectangle2.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/DrawText.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/Chamfer.png`} style={{ width: "20px", height: "20px" }}/>
                </div>
            </div>
            <div style={{ width: "45px", height: "1px", backgroundColor: "rgba(255,255,255,0.3)" }} />
            <img src={`${base}/icons/ConstraintAnnotation.png`} style={{ width: "45px", height: "45px" }}/>
            <div style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                gap: "5px",
            }}>
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "5px",
                }}> 
                    <img src={`${base}/icons/ConstraintTangent.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/ConstraintParallel.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/ConstraintCoincide.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/ConstraintPerpendicular.png`} style={{ width: "20px", height: "20px" }}/>
                </div>
                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "5px",
                }}>
                    <img src={`${base}/icons/ConstraintVertical.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/ConstraintHorizontal.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/ConstraintConcentric.png`} style={{ width: "20px", height: "20px" }}/>
                    <img src={`${base}/icons/ConstraintEqual.png`} style={{ width: "20px", height: "20px" }}/>
                </div>
            </div>
        </div>
    );
}