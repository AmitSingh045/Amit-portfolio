export interface Profile {
  name: string;
  /** The name as the hero sets it, one entry per line. */
  nameLines: readonly string[];
  role: string;
  intro: string;
  status: string;
  study: { degree: string; university: string };
  home: string;
  email: string;
  github: string;
  linkedin: string;
  cv: string;
}

export const profile: Profile = {
  name: "Amit Kumar Singh",
  nameLines: ["Amit Kumar", "Singh"],
  role: "Java Backend Developer",
  intro: "Computer science student at SOA University, open to internships.",
  status: "Open to Java backend and software development internships. Graduating 2028.",
  study: {
    degree: "B.Tech, Computer Science and Engineering",
    university: "SOA University (ITER), Bhubaneswar",
  },
  home: "Jamshedpur, Jharkhand, India",
  email: "amitsng2005@gmail.com",
  github: "https://github.com/AmitSingh045",
  linkedin: "https://www.linkedin.com/in/amit-kumar-singh-6ab422331",
  cv: "/Amit_Kumar_Singh_CV.pdf",
};

export const about = {
  title: "About me",
  text: "I'm a computer science student who likes the part of an app you never see. Right now I'm focused on Java backend development. I learned how the pieces fit by building full Django apps: APIs, databases, logins and tests.",
  portrait: { file: "amit.webp", alt: "Portrait of Amit Kumar Singh", initials: "AKS" },
  facts: ["CGPA 8.6\u00a0/\u00a010", "Graduating 2028", "4 projects built"],
} as const;

export const copy = {
  skipLink: "Skip to content",
  chapters: "Chapters",
  baby: { label: "A tiny spider is hiding here", hello: "hi" },
  spider: { rest: "Let the spider rest", wake: "Wake the spider" },
  lost: { title: "This thread leads nowhere", text: "The page you were looking for is not here.", back: "Back to the start" },
  menu: { open: "Menu", close: "Close" },
  hero: { primary: "See my projects", secondary: "Download CV" },
  projects: {
    title: "Four apps, built from the inside out",
    note: "The screens are real unless marked. The names and amounts in them are made up.",
    recreation: "The picture shows a recreation with sample data, not the app itself.",
    enter: "Step inside",
    back: "Back to the city",
    next: "Next",
    previous: "Previous",
    more: "More projects",
    demo: "Try it",
    code: "View code",
    enlarge: "Enlarge",
    close: "Close",
  },
  skills: {
    title: "What I work with",
    focus: "Current focus",
    hint: "Pick a skill to see where I used it.",
    web: "Skills, tied to the ones they belong with and the projects they were used in",
    soundOn: "Turn the sound on",
    soundOff: "Turn the sound off",
  },
  contact: {
    title: "Pull a thread. I'll answer.",
    name: "Your name",
    email: "Your email",
    message: "Message",
    send: "Open in email",
    sent: "Your email app should open with the message filled in. If it does not, copy the address instead.",
    copy: "Copy",
    copied: "Copied",
    cv: "CV",
  },
} as const;

/** One knot on the progress thread for each. */
export const chapters = [
  { label: "Start", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
] as const;

export const navLinks = [
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
] as const;
