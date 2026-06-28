import type { SketchPrimitive } from "@salusoft89/planegcs";

export class Sketch {
    primitives: SketchPrimitive[] = [];
    id: number = 0;
    constructor() {
        globalThis.planegcs.clear_data();
    }
    _dist(p1: [number, number], p2: [number, number]) {
        const dx = p1[0] - p2[0];
        const dy = p1[1] - p2[1];
        return Math.sqrt(dx * dx + dy * dy);
    }
    _angle(p1: [number, number], p2: [number, number]) {
        const dx = p2[0] - p1[0];
        const dy = p2[1] - p1[1];
        return Math.atan2(dy, dx);
    }
    _polar_transform(p1: [number, number], radius: number, angle: number): [number, number] {
        return [p1[0] + radius * Math.cos(angle), p1[1] + radius * Math.sin(angle)];
    }
    _create_recover_function(removal: number[]) {
        return () => this.primitives = this.primitives.filter( (prim) => !removal.includes(Number(prim.id)));
    }
    _find_point(p: string): [number, number] | null {
        const target = Number(p);
        let left = 0;
        let right = this.primitives.length - 1;
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            const prim = this.primitives[mid];
            const idNum = Number(prim.id);
            if (idNum === target) {
                if ("x" in prim && "y" in prim && prim.type === "point") {
                    return [prim.x, prim.y];
                }
                return null;
            } else if (idNum < target) {
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }
        return null;
    }
    _add_point(p: [number, number] | string, removal?: number[]) {
        if (typeof p === 'string') {
            const pf = this._find_point(p);
            if (pf === null) throw Error("Choose non exist ponit");
            removal?.push(this.id);
            this.primitives.push({ id: String(this.id++), type: 'point', x: pf[0], y: pf[1], fixed: false });
            removal?.push(this.id);
            this.primitives.push({ id: String(this.id), type: 'p2p_coincident', p1_id: String(this.id-1), p2_id: p});
            this.id++;
            return {point: pf, id: String(this.id-2)};
        } else {
            removal?.push(this.id);
            this.primitives.push({ id: String(this.id++), type: 'point', x: p[0], y: p[1], fixed: false });
            return {point: p, id: String(this.id-1)};
        }
    }
    add_line(p1: [number, number] | string, p2: [number, number] | string) {
        const removal : number[] = [];
        const point_1 = this._add_point(p1, removal);
        const point_2 = this._add_point(p2, removal);
        removal.push(this.id);
        this.primitives.push({ id: String(this.id++), type: 'line', 
            p1_id: point_1.id, 
            p2_id: point_2.id});
        return this._create_recover_function(removal);
    }
    add_circle(ct: [number, number] | string, radius: number) {
        const removal : number[] = [];
        const point_ct = this._add_point(ct, removal);
        removal.push(this.id);
        this.primitives.push({ id: String(this.id++), type: 'circle', c_id: point_ct.id, radius: radius });
        return this._create_recover_function(removal);
    }
    add_rectangle_pp(p1: [number, number] | string, p3: [number, number] | string) {
        const removal : number[] = [];
        const point_1 = this._add_point(p1, removal);
        const point_3 = this._add_point(p3, removal);
        const p2: [number, number] = [point_1.point[0], point_3.point[1]];
        const p4: [number, number] = [point_3.point[0], point_1.point[1]];
        const point_2 = this._add_point(p2, removal);
        const point_4 = this._add_point(p4, removal);
        const rect = [point_1, point_2, point_3, point_4, point_1];
        for (let i = 0; i < 4; i++) {
            removal.push(this.id);
            this.primitives.push({ id: String(this.id++), type: 'line', 
                p1_id: rect[i].id, 
                p2_id: rect[i+1].id
            });
            removal.push(this.id);
            if (i % 2 === 0) {
                this.primitives.push({ id: String(this.id++), type: 'vertical_l', 
                    l_id: String(this.id-2)
                });
            } else {
                this.primitives.push({ id: String(this.id++), type: 'horizontal_l', 
                    l_id: String(this.id-2)
                });
            }
        }
        return this._create_recover_function(removal);
    }
    add_rectangle_ppp(p1: [number, number] | string, p2: [number, number] | string, p3: [number, number] | string) {
        const removal : number[] = [];
        const point_1 = this._add_point(p1, removal);
        const point_2 = this._add_point(p2, removal);
        const point_3 = this._add_point(p3, removal);
        const p4: [number, number] = [point_1.point[0] + point_3.point[0] - point_2.point[0], point_1.point[1] + point_3.point[1] - point_2.point[1]];
        const point_4 = this._add_point(p4, removal);
        const rect = [point_1, point_2, point_3, point_4, point_1];
        const lines = [];
        for (let i = 0; i < 4; i++) {
            removal.push(this.id);
            lines.push(this.id);
            this.primitives.push({ id: String(this.id++), type: 'line', 
                p1_id: rect[i].id, 
                p2_id: rect[i+1].id
            });
        }
        removal.push(this.id);
        this.primitives.push({ id: String(this.id++), type: 'parallel', l1_id: String(lines[0]), l2_id: String(lines[2])});
        removal.push(this.id);
        this.primitives.push({ id: String(this.id++), type: 'parallel', l1_id: String(lines[1]), l2_id: String(lines[3])});
        removal.push(this.id);
        this.primitives.push({ id: String(this.id++), type: 'perpendicular_ll', l1_id: String(lines[0]), l2_id: String(lines[1])});
        return this._create_recover_function(removal);
    }
    
    add_arc(ct: [number, number] | string, p1: [number, number] | string, angle: number) {
        const removal : number[] = [];
        const point_ct = this._add_point(ct, removal);
        const point_1 = this._add_point(p1, removal);
        const radius = this._dist(point_1.point, point_ct.point);
        const start_angle = this._angle(point_ct.point, point_1.point);
        const end_angle = start_angle + angle;
        const p2 = this._polar_transform(point_ct.point, radius, end_angle);
        const point_2 = this._add_point(p2, removal);
        removal.push(this.id);
        if (angle > 0) {
            this.primitives.push({ id: String(this.id++), type: 'arc', c_id: point_ct.id, radius: radius,
                start_angle: start_angle, end_angle: end_angle,
                start_id: point_1.id, end_id: point_2.id });
        } else {
            this.primitives.push({ id: String(this.id++), type: 'arc', c_id: point_ct.id, radius: radius,
                start_angle: end_angle, end_angle: start_angle,
                start_id: point_2.id, end_id: point_1.id });
        }

        return this._create_recover_function(removal);
    }
};