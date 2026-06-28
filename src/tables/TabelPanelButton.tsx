/* eslint-disable react-refresh/only-export-components */
export const ButtonTriggerEventState = {
    THREED_OPERATION: 0,
    EXTRUDE: 1,
    REVOLVE: 2,
    SKETCH_OPERATION: 100,
    DRAW_LINE: 101,
    DRAW_CIRCLE: 102,
    DRAW_ARC: 103,
    DRAW_RECT_PP: 104,
    DRAW_RECT_PPP: 105,
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const base = (window as any).__VSCODE_BASE__;

let __selected__sketch__ = -1;
let __button__inner__state__ = 0;

export const setSelectedSketch = (selected_sketch: number) => {
    __selected__sketch__ = selected_sketch;
}

const BaseButton = ({src, width, height, onClick}: {src: string, width: string, height: string, onClick: (e: unknown)=>void}) => {
    return (
        <img src={src} 
        style={{ width: width, height: height }} 
        onMouseEnter={e => {
            e.currentTarget.style.filter = "brightness(1.2)";
        }}
        onMouseLeave={e => {
            e.currentTarget.style.filter = "brightness(1)";
        }}
        onClick={ e => {
            onClick(e);
        }}/>
    );
};

export const NewSketchButton = () => {
    return (
        <BaseButton src={`${base}/icons/NewSketch.png`} width="45px" height="45px" onClick={()=>{
            if (__button__inner__state__ !== ButtonTriggerEventState.THREED_OPERATION) return;
            __button__inner__state__ = ButtonTriggerEventState.SKETCH_OPERATION;
        }}/>
    );
};

export const DrawLineButton = () => {
    return (
        <BaseButton src={`${base}/icons/DrawLine.png`} width="20px" height="20px" onClick={()=>{
            if (__button__inner__state__ !== ButtonTriggerEventState.SKETCH_OPERATION || __selected__sketch__ === -1) return;
            __button__inner__state__ = ButtonTriggerEventState.DRAW_LINE;
        }}/>
    );
};

export const DrawCircleButton = () => {
    return (
        <BaseButton src={`${base}/icons/DrawCircle.png`} width="20px" height="20px" onClick={()=>{
            if (__button__inner__state__ !== ButtonTriggerEventState.SKETCH_OPERATION || __selected__sketch__ === -1) return;
            __button__inner__state__ = ButtonTriggerEventState.DRAW_CIRCLE;
        }}/>
    );
};