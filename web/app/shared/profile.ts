/** Public profile facts, used by the home, labs and about pages. */
export const profile = {
  name: "Atish Sharma",
  title: "Associate Tech Lead",
  company: "Watermark Insights",
  experience: "13+ years",
  linkedIn: "https://www.linkedin.com/in/atishsharmadeveloper/",
  skills: [
    { area: "Languages", items: ["Java", "SQL", "TypeScript", "JavaScript", "PL/SQL"] },
    {
      area: "Backend",
      items: ["Spring Boot", "Microservices", "Hibernate ORM", "RabbitMQ"],
    },
    { area: "Frontend", items: ["React", "Redux Toolkit", "React Native (Expo)", "HTML and CSS"] },
    { area: "Databases", items: ["PostgreSQL", "MySQL"] },
    { area: "Tools", items: ["Git", "Maven", "Docker", "Claude Code", "Cursor"] },
  ],
  projects: [
    {
      name: "Atish Labs",
      summary: "This site: a blog with its own admin dashboard, login and feedback inbox.",
      stack: ["React", "Spring Boot", "PostgreSQL", "Docker"],
      url: "https://github.com/atish-github/atish-labs",
    },
  ],
  education: {
    degree: "Bachelor of Engineering, Computer Science and Engineering",
    school: "Sant Longowal Institute of Engineering and Technology",
  },
  interests: ["Table tennis", "Cricket", "Computer games", "Guitar"],
} as const;
