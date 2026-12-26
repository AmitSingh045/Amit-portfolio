import { about, profile } from "@/data/profile";
import { focusSkill, skillGroups } from "@/data/skills";
import { siteUrl } from "@/lib/site";
import Homecoming from "@/components/project/Homecoming";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Footer from "@/components/sections/Footer";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Motion from "@/components/ui/Motion";
import MotionProvider from "@/components/ui/MotionProvider";
import Nav from "@/components/ui/Nav";
import ProgressThread from "@/components/ui/ProgressThread";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  description: profile.status,
  url: siteUrl,
  image: `${siteUrl}/images/${about.portrait.file}`,
  email: `mailto:${profile.email}`,
  affiliation: { "@type": "CollegeOrUniversity", name: profile.study.university },
  homeLocation: { "@type": "Place", name: profile.home },
  knowsAbout: [focusSkill, ...skillGroups.flatMap((group) => group.items)],
  sameAs: [profile.github, profile.linkedin],
};

export default function HomePage() {
  return (
    <MotionProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Homecoming />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <ProgressThread />
      <Motion />
    </MotionProvider>
  );
}
