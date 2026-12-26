import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { createWeb, ringPath, spokePath } from "@/lib/web";

export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function webImage() {
  const web = createWeb({ seed: 21, spokes: 17, rings: 11 });
  const rings = web.nodes.map((ring) => ringPath(ring, 620)).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="-880 -300 1200 630"><g fill="none" stroke="#EEF1F6" stroke-opacity=".42" stroke-width="1.5"><path d="${spokePath(web, 620, 2)}"/><path d="${rings}"/></g><circle r="10" fill="#4D8DFF"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#07080D", color: "#EEF1F6" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={webImage()} width={1200} height={630} alt="" style={{ position: "absolute" }} />
        <div
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundImage: "linear-gradient(90deg, rgba(7,8,13,.95) 20%, rgba(7,8,13,0) 75%)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 72 }}>
          {profile.nameLines.map((line) => (
            <div key={line} style={{ fontSize: 120, lineHeight: 1, letterSpacing: -4 }}>
              {line}
            </div>
          ))}
          <div style={{ fontSize: 38, marginTop: 28 }}>{profile.role}</div>
        </div>
      </div>
    ),
    size
  );
}
