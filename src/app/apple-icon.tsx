import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The same mark as icon.svg, for home screens that need a PNG. */
export default function AppleIcon() {
  const mark = readFileSync(join(process.cwd(), "src", "app", "icon.svg")).toString("base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#07080D" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/svg+xml;base64,${mark}`} width={180} height={180} alt="" />
      </div>
    ),
    size
  );
}
