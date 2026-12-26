import { experience, profile, projects, sections } from "@/lib/data";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Optional Markdown index for agents. Keep contact details on the portfolio.
export function GET() {
  const url = (path: string) => new URL(path, site).href;
  const lines = [
    "# " + profile.name,
    "",
    "> " + profile.role + " based in " + profile.location + ". " + profile.intro,
    "",
    "## Portfolio",
    "",
    ...sections.map(({ id, label }) => "- [" + label + "](" + url(id === "home" ? "/" : "#" + id) + ")"),
    "",
    "## Experience",
    "",
    ...experience.map(job => "- [" + job.role + " at " + job.company + "](" + url("#experience") + ") (" + job.period + "). " + job.summary),
    "",
    "## Projects",
    "",
    ...projects.map(project => {
      const repo = project.links?.find(link => link.type === "github");
      return "- [" + project.title + "](" + (repo?.href || url("#projects")) + ") — " + project.description;
    }),
    "",
    "## Profiles",
    "",
    "- [GitHub](" + profile.github + ")",
    "- [LinkedIn](" + profile.linkedin + ")",
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
