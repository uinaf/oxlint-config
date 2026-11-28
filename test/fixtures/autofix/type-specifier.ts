import { type Shape } from "./side-effect.ts";

export const area = (shape: Shape): number => shape.side * shape.side;
