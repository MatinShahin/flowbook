export declare const CANVAS: { W: number; H: number; NODE_W: number; NODE_H: number };
export declare const LEVELS: string[];
export declare const KINDS: string[];
export declare const FLOW_KINDS: string[];
export declare const PHASES: string[];
export declare function validateLesson(lesson: unknown, opts?: { fileId?: string }): { errors: string[]; warnings: string[] };
