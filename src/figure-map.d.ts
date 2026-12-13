export type FigureKind = 'person' | 'group' | 'robot' | 'chip' | 'server' | 'laptop' | 'phone' | 'database' | 'globe' | 'cloud' | 'shield' | 'queue' | 'vault' | 'doc' | 'cube';
export declare const FIGURES: FigureKind[];
export declare function figureFor(node: { icon?: string; figure?: string }): FigureKind | null;
export declare const FIG: { scale: number; top: number; bottom: number; artHalfW: number; edgeR: number; labelY: number; subY: number };
export declare function figureBox(node: { x: number; y: number; label?: string; sub?: string }): { cx: number; cy: number; w: number; h: number };
export declare const FRAME: { x: number; y: number; w: number; h: number };
