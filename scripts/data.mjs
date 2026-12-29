import { writeFileSync } from "node:fs";
const save = (name, data) =>
  writeFileSync("public/data/" + name + ".json", JSON.stringify(data, null, 2));
const companies =
  "Orbitlane|FormaNest|Stackmint|QuillPeak|LumoGrid|EmberDock|Pixelgrove|VelaNorth|CobaltFin|Asterloom|Cloudspoke|NovaSprig|Loopquarry|Brightkite Labs|Mintfold|Fluxhaven"
    .split("|")
    .map((name, i) => ({
      name,
      id: "COMP-" + String(i + 1).padStart(3, "0"),
      logo: null,
      website: null,
    }));
const roles =
  `Frontend Developer|Web Development|React,TypeScript,CSS|build accessible checkout screens
Product Designer|UI/UX|Figma,Prototyping,User Research|test mobile onboarding flows
Data Analyst|Data Science|SQL,Python,Tableau|model customer retention by cohort
Backend Engineer|Software Development|Python,PostgreSQL,Git|implement inventory synchronization
Growth Marketer|Marketing|SEO,Analytics,Copywriting|compare campaign conversion rates
ML Engineer|Machine Learning|Python,PyTorch,Pandas|evaluate recommendation models
Financial Analyst|Finance|Excel,Forecasting,Accounting|prepare quarterly cash flow forecasts
Security Analyst|Cybersecurity|Linux,Networking,SIEM|triage identity alerts
Cloud Engineer|Cloud Computing|AWS,Terraform,Linux|automate deployment environments
Visual Designer|Design|Illustrator,Figma,Branding|create a modular brand library
Business Analyst|Business|Excel,SQL,Strategy|map procurement bottlenecks
AI Engineer|Artificial Intelligence|Python,NLP,Transformers|benchmark multilingual document search
DevOps Engineer|DevOps|Docker,Kubernetes,CI/CD|improve release pipelines
Full Stack Developer|Web Development|React,Node.js,SQL|ship a reporting dashboard
Mobile Developer|Software Development|Kotlin,Android,Git|develop offline mobile features
Data Scientist|Data Science|Python,Statistics,SQL|forecast regional demand`
    .split("\n")
    .map((r) => r.split("|"));
const places = [
  "Bengaluru|India|INR|1100000",
  "Remote|Worldwide|USD|85000",
  "Mumbai|India|INR|950000",
  "London|United Kingdom|GBP|51000",
  "Berlin|Germany|EUR|62000",
  "Toronto|Canada|CAD|82000",
  "Singapore|Singapore|SGD|75000",
  "Sydney|Australia|AUD|94000",
  "Austin|United States|USD|99000",
  "Pune|India|INR|820000",
  "Hyderabad|India|INR|990000",
  "Delhi|India|INR|910000",
  "Remote|India|INR|1080000",
];
const rows = Array.from({ length: 100 }, (_, i) => {
  const intern = i < 40,
    grad = i >= 80 && i < 90,
    type = intern
      ? "internship"
      : i < 80
        ? "full-time"
        : grad
          ? "graduate programme"
          : ["part-time", "contract", "freelance"][i % 3];
  const [role, category, list, task] = roles[i % 16],
    skills = list.split(","),
    title = role + (intern ? " Intern" : grad ? " Graduate Programme" : "");
  const [location, country, currency, base] =
      places[i === 49 ? 1 : i === 50 ? 2 : i % 13].split("|"),
    city = location === "Remote" ? null : location;
  const experience_level = intern
    ? "student"
    : grad
      ? "graduate"
      : ["entry-level", "mid-level", "senior"][i % 3];
  const paid = !intern || i % 11 !== 7,
    period = intern || i >= 90 ? "month" : "year";
  const min = paid
    ? Math.round(
        (i === 0
          ? 25000
          : +base *
            (intern ? 0.02 : i >= 90 ? 0.045 : 0.75) *
            (1 + (i % 7) * 0.12)) / 100,
      ) * 100
    : 0;
  const company =
    companies[i === 49 ? 1 : i === 50 ? 2 : (i + Math.floor(i / 16) * 5) % 16];
  return {
    id: "OPP-" + String(i + 1).padStart(4, "0"),
    slug: title.toLowerCase().replaceAll(" ", "-") + "-" + (i + 1),
    title,
    company,
    opportunity_type: type,
    location,
    city,
    country,
    work_mode: city
      ? ["hybrid", "on-site", "on-site", "hybrid", "on-site"][i % 5]
      : "remote",
    experience_level,
    salary: { min, max: Math.round(min * 1.4), currency, period },
    is_paid: paid,
    duration: intern ? [3, 6, 2, 4][i % 4] + " months" : null,
    skills,
    category,
    description: `Join the ${category} team at ${company.name} to ${task}. Work with a ${intern ? "dedicated mentor" : "cross-functional team"} from initial research through delivery.`,
    responsibilities: [
      `Use ${skills[0]} to ${task}.`,
      `Review results with the ${category} lead and document next steps.`,
    ],
    requirements: [
      `Practical familiarity with ${skills.join(", ")}.`,
      `Bring a sample of your work in ${category}.`,
    ],
    eligibility: [
      intern
        ? "Enrolled students or recent graduates"
        : grad
          ? "Graduating in 2026 or 2027"
          : { "entry-level": "0–2", "mid-level": "3–5", senior: "6+" }[
              experience_level
            ] + " years of relevant experience",
      city
        ? "Available to work in " + city
        : "Remote availability within " + country,
    ],
    application_url: "/demo",
    application_deadline: new Date(Date.UTC(2027, 1, 1 + ((i * 17) % 89)))
      .toISOString()
      .slice(0, 10),
    published_at: new Date(Date.UTC(2026, 11, 29, 10 - i * 9)).toISOString(),
    source: "Demonstration dataset",
    status: "active",
    is_featured: [0, 49, 50, 52, 60, 80].includes(i),
  };
});
save("companies", companies);
save("categories", [...new Set(rows.map((x) => x.category))]);
save("skills", [...new Set(rows.flatMap((x) => x.skills))].sort());
save("opportunities", rows);
save("internships", rows.slice(0, 40));
save("jobs", rows.slice(40));
writeFileSync("public/sample.json", JSON.stringify(rows.slice(0, 5), null, 2));
writeFileSync(
  "public/sample.csv",
  "id,title,company\n" +
    rows
      .slice(0, 5)
      .map((j) => [j.id, j.title, j.company.name].join(","))
      .join("\n"),
);
