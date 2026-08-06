const experiences = [
  {
    period: "July 2025 — Present",
    role: "Web Developer",
    company: "Lead Sure Media Pvt. Ltd.",
    description:
      "Developed SEO-optimized web applications using PHP, MySQL, JavaScript, and AJAX across multiple client-facing production websites. Engineered backend logic and optimized database queries to improve application performance, reliability, and scalability. Integrated frontend and backend components end-to-end, translating business requirements into functional, production-ready features. Improved organic search visibility by restructuring page hierarchy, metadata, and content architecture for SEO performance.",
    technologies: ["PHP", "MySQL", "JavaScript", "AJAX", "HTML", "CSS"],
    current: true,
  },
  {
    period: "July 2024 — Aug 2024",
    role: "Web Developer Intern",
    company: "CODSOFT",
    description:
      "Built responsive front-end features using HTML, CSS, and JavaScript, converting UI/UX requirements into functional interfaces. Developed backend modules and RESTful API endpoints using Node.js, Express.js, and MongoDB to support core application functionality.",
    technologies: [
      "HTML",
      "CSS",
      "JavaScript",
      "Node.js",
      "Express.js",
      "MongoDB",
    ],
    current: false,
  },
];
const Experience = () => {
  return (
    <section id="experience" className="py-10 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />
      <div className="container mx-auto px-6 relative z-10">
        {/* section header */}
        <div className="max-w-3xl mb-16">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase">
            Career Journey
          </span>
          <h2 className="text-4xl md:text-5xl font-bold leading-tight animate-fade-in animate-delay-100 text-secondary-foreground">
            Experience that{" "}
            <span className="font-serif italic font-normal text-white">
              speaks volumes.
            </span>
          </h2>
          <p className="text-muted-foreground animate-fade-in aminate-delay-200">
            {" "}
            Building scalable web applications with clean code, responsive
            interfaces, secure backends, REST APIs, and AI-powered user
            experiences.
          </p>
        </div>
        {/* timeline */}
        <div className="relative">
          <div className="timeline-glow absolute left-0 md:left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-primary/70 via-primary/30 to-transparent md:-translate-x-1/2 shadow-[0_0_25px_rgba(32,178,116,0.8)]" />
          {/* Experience items */}
          <div className="space-y-12">
            {experiences.map((exp, index) => (
              <div
                key={index}
                className="relative grid md:grid-cols-2 gap-8 animate-fade-in"
                style={{ animationDelay: `${(index + 1) * 150}ms` }}
              >
                {/* timeline dot */}
                <div className="absolute left-0 md:left-1/2 top-0 w-3 h-3 bg-primary rounded-full -translate-x-1/2 ring-4 ring-background z-10">
                  {exp.current && (
                    <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-75" />
                  )}
                </div>
                {/* Content */}
                <div
                  className={`pl-8 md:pl-0 ${index % 2 === 0 ? "md:pr-16 md:text-right" : "md:col-start-2 md:pl-16 "}`}
                >
                  <div
                    className={`glass p-6 rounded-2xl border border-primary-30 hover:border-primary/50 transition-all duration-500`}
                  >
                    <span className="text-sm text-primary font-medium">
                      {exp.period}
                    </span>
                    <h3 className="text-xl font-semibold mt-2">{exp.role}</h3>
                    <p className="text-muted-foreground">{exp.company}</p>
                    <p className="text-sm text-muted-foreground mt-4">
                      {exp.description}
                    </p>
                    <div
                      className={`flex flex-wrap gap-2 mt-4 ${index % 2 === 0 ? "md:justify-end" : ""}`}
                    >
                      {exp.technologies.map((tech, techIdx) => (
                        <span
                          key={techIdx}
                          className="px-3 py-1 bg-surface text-xs rounded-full text-muted-foreground"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
