import { SLAB_COUNT } from "@/lib/stackGeometry";

/** Smoothed values for the current frame. Stack writes, its children read. */
export interface StackFrame {
  time: number;
  levels: number[];
  open: number;
  phase: number;
  pointer: { x: number; y: number };
  dim: number[];
  light: { y: number; strength: number };
}

export function createStackFrame(): StackFrame {
  return {
    time: 0,
    levels: new Array(SLAB_COUNT).fill(0),
    open: 0,
    phase: 0,
    pointer: { x: 0, y: 0 },
    dim: new Array(SLAB_COUNT).fill(1),
    light: { y: 0, strength: 1 },
  };
}
