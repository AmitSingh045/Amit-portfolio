import { Vector2, Vector4 } from "three";
import * as palette from "@/lib/palette";

/**
 * Uniforms shared by every material of the scene. The camera rig writes them
 * once per frame, and each material reads the same objects.
 */
export const shared = {
  uTime: { value: 0 },
  /** 1 in the hero, 0 when the scene has sunk into the night. */
  uFade: { value: 1 },
  /** Size of the drawing buffer. */
  uResolution: { value: new Vector2(1, 1) },
  /** Device pixels per CSS pixel. */
  uPixel: { value: 1 },
  /** The spider's light: a place in view space, and its strength. */
  uSpider: { value: new Vector4(0, 0, -10, 0) },
  /** The ring of its sense: origin and radius in CSS pixels, and strength. */
  uPulse: { value: new Vector4(0, 0, 0, 0) },
  uNight: { value: palette.night },
  uSteel: { value: palette.steel },
  uLine: { value: palette.line },
  uSilk: { value: palette.silk },
  uMist: { value: palette.mist },
  uBlood: { value: palette.blood },
  uFlare: { value: palette.flare },
  uVolt: { value: palette.volt },
};
