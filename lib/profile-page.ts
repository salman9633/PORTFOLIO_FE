import { about, experience, profile, projects, skills } from "./data";
import { site } from "./site";

const personId = new URL("#person", site).href;
const currentJob = experience.find(job => job.period.endsWith("Present"));

export const profilePage = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": new URL("#profile", site).href,
  url: site.href,
  name: profile.name + " | " + profile.role,
  mainEntity: {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    jobTitle: profile.role,
    description: profile.intro,
    url: site.href,
    sameAs: [profile.github, profile.linkedin],
    homeLocation: { "@type": "Country", name: profile.location },
    alumniOf: { "@type": "CollegeOrUniversity", name: about.education.school },
    worksFor: currentJob && { "@type": "Organization", name: currentJob.company },
    knowsAbout: skills.flatMap(group => group.items),
  },
  hasPart: projects.map(project => ({
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    keywords: project.tech,
    creator: { "@id": personId },
    url: project.links?.find(link => link.type === "github")?.href,
  })),
};
