import { sections } from "../data/portfolio.js";
import { approvedCount, courses } from "../data/academic.js";
import { translator } from "./messages.js";

export function progressFor(language) {
  return new Intl.NumberFormat(language === "en" ? "en" : "es-AR", {
    style: "percent", maximumFractionDigits: 2,
  }).format(approvedCount / courses.length);
}

const introductions = {
  about: "I’m a full-stack developer who enjoys building web applications that solve real problems. At Kaizen Software I worked on web development; at Simple Business I built business tools, CRM integrations and automated workflows. I like connecting tools and testing solutions with the people who use them. I’m still learning, both as a developer and as a teammate.",
  projects: "Each project is a mission: a specific problem, the tools I chose, and a solution I’ve built or am still working on.",
  education: "I started studying Information Systems Engineering at Universidad Nacional de Villa Mercedes in 2021. In May 2026, I earned the intermediate University Systems Analyst qualification. It gave me a strong foundation in software development, databases, information systems and software engineering.",
  contact: "Have a project in mind, a proposal, or just want to talk about development? Get in touch by email or LinkedIn. You can find more of my work on GitHub.",
  cv: "Download my CV (PDF, in Spanish) for my full professional background.",
};
const projects = {
  Cenprofar: "A web application for Cenprofar. I developed the on-duty pharmacy feature and its scheduling logic, the pharmacy management panel, and the calendar used to assign shifts.",
  MundoQuiz: "A flag recognition game I built with plain JavaScript, HTML and CSS, without frameworks. I used Firebase for hosting and to store user data.",
  "Lista de tareas": "A task tracker I built in React for my Web Programming final exam. It lets you organize tasks, track progress and view reports.",
  "Portfolio 3D interactivo": "I built this low-poly room with interactive objects, animations, audio, responsive camera framing and a classic mode. It runs on React and Three.js and is deployed on Vercel.",
};
const jobs = {
  "Simple Business": [
    "Built dashboards and web apps for sales and operations using React, TypeScript, Next.js and Supabase/PostgreSQL.",
    "Set up Airtable bases, interfaces and reports, and a CRM in GoHighLevel with Kanban boards and calendars to track sales, payments and commissions.",
    "Built and debugged n8n and Zapier workflows using REST APIs and webhooks to connect calendars, forms and messaging.",
    "Tracked campaigns with UTM parameters, consolidated metrics and automated AI-assisted summaries for the sales team.",
    "Mapped processes, documented requirements and tested changes with users, keeping delivered work distinct from proposals.",
  ],
  "Kaizen Software": [
    "Developed and maintained Cenprofar across the frontend and backend using TypeScript, Next.js, tRPC and Prisma.",
    "Implemented on-duty pharmacy scheduling, the pharmacy management panel and the shift calendar.",
    "Worked with an existing codebase and collaborated within the team’s development workflow.",
  ],
};

const t = translator("en");
const englishSections = Object.fromEntries(Object.entries(sections).map(([id, source]) => {
  const section = { ...source, label: t(source.label), title: t(source.title), subtitle: t(source.subtitle),
    body: introductions[id] ?? source.body, lines: source.lines.map(text => t(text)) };
  if (source.facts) section.facts = source.facts.map(fact => ({ ...fact, label: t(fact.label), value: t(fact.value),
    ...(fact.label === "Avance de carrera" && { value: progressFor("en"), detail: `${approvedCount} of ${courses.length} courses passed` }) }));
  if (source.experience) section.experience = source.experience.map(job => ({
    ...job, role: t(job.role), contributions: jobs[job.company] ?? job.contributions,
  }));
  if (source.projects) section.projects = source.projects.map(project => ({
    ...project, title: t(project.title), code: project.code.replace("MISIÓN", "MISSION"),
    description: projects[project.title] ?? project.description, status: t(project.status),
    actions: project.actions.map(action => ({ ...action, label: t(action.label) })),
  }));
  if (source.links) section.links = source.links.map(link => ({ ...link, label: t(link.label) }));
  return [id, section];
}));

export function sectionsFor(language) { return language === "en" ? englishSections : sections; }

export const skillDescriptions = {
  "web-base": "HTML gives a page its structure, CSS defines its appearance, and JavaScript adds behavior. These are the foundations of my web interfaces.",
  components: "I use React to organize interfaces into components, TypeScript to add type checking, and Tailwind CSS for styling. They work well together without requiring one another.",
  apps: "Next.js extends React to full-stack apps. In the T3 stack I connect it to TypeScript, tRPC and Prisma, which also appear on the backend path.",
  "3d": "Three.js builds the 3D scene and React Three Fiber brings it into React. This portfolio uses both; it doesn’t need Next.js.",
  storage: "Data models, relationships and queries make it possible to store and retrieve information. MySQL and PostgreSQL are alternatives, not consecutive steps.",
  services: "Prisma connects application code to databases. Supabase, Firebase and Airtable offer different ways to handle data and services; I choose according to the project.",
  integration: "I use tRPC and REST APIs to exchange data. Webhooks notify other systems about events, connecting this path to automation.",
  flows: "I connect triggers, data and actions to automate tasks. REST APIs and webhooks from the backend path are part of these integrations.",
  crm: "These tools support sales follow-up and messaging. Workflows coordinate data and actions across them to fit the team’s needs.",
  operations: "Calendars, spreadsheets and community platforms support daily operations. They can run independently or be integrated when a process calls for it.",
  programming: "My programming background covers logic, data structures and problem solving. These skills transfer across projects; they aren’t prerequisites for Docker or RabbitMQ.",
  async: "In a messaging project I combined queues, containers and load tests to study concurrency and fault tolerance.",
  deploy: "I deploy web apps and check how they behave outside the local environment. This complements web development and doesn’t depend on RabbitMQ.",
  python: "I use Python for scripting and working with data. It also provides the technical foundation for my thesis.",
  ml: "For my student dropout thesis, I’m working with machine learning and Random Forest. It’s ongoing research, not a finished product.",
  llm: "I integrate language models into workflows to generate summaries, then validate their output. This draws on automation and APIs without training a model from scratch.",
  metrics: "I organize campaign metrics and UTM parameters. That work complements dashboards and automation and is distinct from predictive modeling.",
  collaboration: "Version control, coordination, design and documentation support every stage of development. Each tool serves a different purpose within the team.",
  practice: "Understanding a need, agreeing on a solution and testing it with users connects technical decisions to day-to-day work.",
  languages: "Communication supports teamwork. Reading technical English helps me use documentation and keep learning.",
};

export function courseNote(course, language) {
  if (language !== "en") return course.note;
  if (course.id === "43") return "My internship at Kaizen is complete; the final academic report is pending. Starting the internship requires passing 80% of the courses.";
  if (course.id === "44") return "In progress. Thesis: Predictive Model of Student Dropout. Starting requires passing 80% of the courses; the final assessment requires passing every course in the curriculum.";
  return t(course.note);
}
