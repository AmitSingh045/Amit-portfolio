export interface Profile {
  name: string;
  headline: readonly string[];
  intro: string;
  status: string;
  graduation: number;
  study: {
    degree: string;
    field: string;
    university: string;
    city: string;
    cgpa: string;
  };
  home: string;
  email: string;
  github: string;
  linkedin: string;
  cv: string;
  coursework: readonly string[];
  interests: readonly string[];
}

export const profile: Profile = {
  name: "Amit Kumar Singh",
  // One entry per line. The hero sets the breaks, so the type can run large.
  headline: ["I build", "web apps", "from the", "database up."],
  intro:
    "Amit Kumar Singh. Computer science student at SOA University (ITER), currently focused on Java backend development, with projects built in Python and Django. Open to software and backend internships, graduating 2028.",
  status: "Open to software and backend internships",
  graduation: 2028,
  study: {
    degree: "B.Tech",
    field: "Computer Science and Engineering",
    university: "SOA University (ITER)",
    city: "Bhubaneswar",
    cgpa: "8.6 / 10",
  },
  home: "Jamshedpur, Jharkhand, India",
  email: "amitsng2005@gmail.com",
  github: "https://github.com/AmitSingh045",
  linkedin: "https://www.linkedin.com/in/amit-kumar-singh-6ab422331",
  cv: "/Amit_Kumar_Singh_CV.pdf",
  coursework: [
    "Data Structures and Algorithms",
    "Object-Oriented Programming",
    "Linear Algebra",
    "Database Fundamentals",
    "Web Development",
  ],
  interests: ["web applications", "artificial intelligence", "mathematics"],
};

export const copy = {
  skipLink: "Skip to content",
  hero: { primary: "See my work", secondary: "Email me" },
  journey: {
    title: "Follow the request",
    intro: "What happens when someone publishes a post on a Django site, layer by layer.",
    codeCaption: "Simplified example",
  },
  work: { title: "Four apps, built in Django", demoCaption: "Interactive recreation of the interface" },
  skills: {
    title: "What I work with",
    frameworks: "Frameworks and libraries",
    databases: "Databases",
    tools: "Tools",
    concepts: "Concepts",
    coursework: "Coursework",
    interests: "Interests",
  },
  education: { title: "Education", graduating: "Graduating", cgpa: "CGPA" },
  contact: {
    title: "Have an internship or a project? Send a request.",
    copyHint: "Copy email address",
    copied: "Copied",
    mailto: "Write an email",
  },
} as const;

export const navLinks = [
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
] as const;

export const contactLinks = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "CV", href: profile.cv },
] as const;
