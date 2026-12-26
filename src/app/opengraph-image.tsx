import { profile } from "@/data/profile";
import shareImage, { shareSize } from "@/lib/shareImage";

export const alt = `${profile.name}, ${profile.role}`;
export const size = shareSize;
export const contentType = "image/png";

export default function Image() {
  return shareImage(profile.nameLines, profile.role);
}
