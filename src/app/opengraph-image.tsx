import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { levels, outline, project, SLAB_COUNT, SLAB_THICKNESS } from "@/lib/stackGeometry";
import { palette } from "@/lib/shaderParams";

export const alt = `${profile.name}. ${profile.headline.join(" ")}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function stackSvg() {
  const heights = levels(0.35, 0);
  const slabs = Array.from({ length: SLAB_COUNT }, (_, n) => {
    const y = heights[SLAB_COUNT - 1 - n];
    const face = (offset: number) =>
      outline()
        .map(([x, z]) => project(x, y + offset, z).map((v) => (v * 330).toFixed(1)).join(" "))
        .join("L");
    return `<path d="M${face(-SLAB_THICKNESS)}Z" fill="${palette.slab}" stroke="${palette.edge}" stroke-width="2"/><path d="M${face(0)}Z" fill="${palette.deep}" stroke="${palette.bone}" stroke-width="2"/>`;
  }).join("");
  const [x, y] = project(0, heights[0] + 0.06, 0);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="560" viewBox="-250 -280 500 560">${slabs}<circle cx="${x * 330}" cy="${y * 330}" r="13" fill="${palette.request}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 64px 0 72px",
          background: palette.ink,
          color: palette.bone,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          {profile.headline.map((line) => (
            <div key={line} style={{ fontSize: 88, lineHeight: 1, letterSpacing: -3 }}>
              {line}
            </div>
          ))}
          <div style={{ fontSize: 30, marginTop: 40 }}>{profile.name}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={stackSvg()} width={500} height={560} alt="" />
      </div>
    ),
    size
  );
}
