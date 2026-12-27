import { profile, pixelMindResults, experience, projects, about, skills } from "@/lib/data";

export function answer(input:string) {
  const q=input.toLowerCase();
  if (/available|availability|remote|opportunities/.test(q)) return profile.availability+". "+profile.workPreference+" from "+profile.location+".";
  if (/latency|response times?|performance|optimization|optimisation/.test(q)) {
    return "Approximate Pixel Mind API response times before and after optimization.\n"+
      pixelMindResults.api.map(([name,before,after])=>name+" — "+before+" → "+after).join("\n");
  }
  if (/migration|migrated/.test(q)) return experience[0].points[1];
  if (/contact|email|hire|reach/.test(q)) return "You can reach Salman at "+profile.email;
  if (/where.*(based|live)|location/.test(q)) return profile.location;
  if (/education|degree|studied|university|college/.test(q)) return about.education.degree+" at "+about.education.school+" ("+about.education.period+")";
  if (/certificat|certified|courses/.test(q)) return about.certifications.map(c=>c.name+" — "+c.issuer+" ("+c.date+")").join("\n");
  if (/linkedin/.test(q)) return profile.linkedin;
  if (/github/.test(q)) return profile.github;
  if (/speak|spoken|english|malayalam|hindi|arabic/.test(q) || (q.includes("language") && !/program|cod(e|ing)/.test(q))) return about.languages;
  if (/how (many years|long)|years of experience/.test(q)) return about.facts[0]+".";
  const project=projects.find(p=>q.includes(p.title.split(" ")[0].toLowerCase())) || (/bank/.test(q)?projects[1]:/game|commerce/.test(q)?projects[0]:/blind/.test(q)?projects[2]:null);
  if(project) return project.description;
  const job=experience.find(e=>q.includes(e.company.toLowerCase().split(" ")[0]));
  if(job) return job.role+" at "+job.company+" ("+job.period+"). "+job.summary+" "+job.points.join(" ");
  if(/project|portfolio|built/.test(q))return projects.map(p=>p.title+" — "+p.description).join("\n\n");
  if(/work|experience|job|career|employer/.test(q))return experience.map(e=>e.role+" at "+e.company+" ("+e.period+")").join("\n\n");
  if(/skill|stack|tech|language|backend|frontend/.test(q)||skills.some(s=>s.items.some(t=>q.includes(t.toLowerCase()))))return skills.map(s=>s.group+": "+s.items.join(", ")).join("\n");
  if(/salman|about|who|^hi\b|hello/.test(q))return profile.name+" is a "+profile.role.toLowerCase()+" based in "+profile.location+". "+profile.intro.replace("I build","He builds");
  return "I couldn’t find that in Salman’s portfolio. Try a question about his skills, work or projects, or email "+profile.email+".";
}
