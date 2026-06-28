import * as THREE from 'three';


export default abstract class UIElementBase3D extends THREE.Object3D {
    public visibility: number = 0;
    public parent_id?: string = "root";
    constructor() { super(); }
    // mouse event trigger
    onHover(props: unknown): void {void props;}
    onLeave(): void {}
    onClick(props: unknown): void {void props;}
    onRightClick(props: unknown): void {void props;}
    onDoubleClick(props: unknown): void {void props;}
    onDragStart(props: unknown): void {void props;}
    onDragEnd(props: unknown): void {void props;}
    onDrag(props: unknown): void {void props;}
    // attention event
    onFocus(props: unknown): void {void props;}
    onBlur(props: unknown): void {void props;}
    // hierarchy manage event
    onAttach(props: unknown): void {void props;}
    onDetach(props: unknown): void {void props;}
    // reset all
    onReset(): void {};
    // set visibility
    setVisibility(visibility: number): void {void visibility};
    // add child
    addChild(child: unknown): void {void child;}
    // destroy and release event
    abstract dispose(): void;
}