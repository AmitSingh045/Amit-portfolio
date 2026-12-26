import { Vector3 } from "three";

/** The tokens of _tokens.scss, as plain sRGB values for the shaders. */
const rgb = (hex: number) => new Vector3((hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

export const night = rgb(0x07080d);
export const steel = rgb(0x11141d);
export const line = rgb(0x2a3040);
export const silk = rgb(0xeef1f6);
export const mist = rgb(0xa3abba);
export const blood = rgb(0xc81e36);
export const flare = rgb(0xff5468);
export const volt = rgb(0x4d8dff);
