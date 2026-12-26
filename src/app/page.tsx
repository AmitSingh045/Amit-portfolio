import { profile } from "@/data/profile";
import { siteUrl } from "@/lib/site";
import CanvasHost from "@/components/canvas/CanvasHost";
import Contact from "@/components/sections/Contact";
import Education from "@/components/sections/Education";
import Hero from "@/components/sections/Hero";
import RequestJourney from "@/components/sections/RequestJourney";
import Skills from "@/components/sections/Skills";
import Work from "@/components/sections/Work";
import Motion from "@/components/ui/Motion";
import MotionProvider from "@/components/ui/MotionProvider";
import Nav from "@/components/ui/Nav";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  email: `mailto:${profile.email}`,
  description: profile.status,
  affiliation: { "@type": "CollegeOrUniversity", name: profile.study.university },
  homeLocation: { "@type": "Place", name: profile.home },
  knowsAbout: ["Java", "Python", "Django", ...profile.coursework],
  sameAs: [profile.github, profile.linkedin],
};

export default function HomePage() {
  return (
    <MotionProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <RequestJourney />
        <Work />
        <Skills />
        <Education />
        <Contact />
      </main>
      <CanvasHost />
      <Motion />
    </MotionProvider>
  );
}
