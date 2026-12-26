import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import shareImage, { shareSize } from "@/lib/shareImage";

export const alt = `A project by ${profile.name}`;
export const size = shareSize;
export const contentType = "image/png";

export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const name = projects.find((project) => project.slug === slug)?.name ?? profile.name;
  // Two short lines instead of one that runs off the picture.
  const cut = name.lastIndexOf(" ");
  return shareImage([name.slice(0, cut), name.slice(cut + 1)], `By ${profile.name}`);
}
