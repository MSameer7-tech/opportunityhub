import { z } from "zod";
const str = z.string().min(1),
  arr = z.array(str);
export const company = z.object({
  name: str,
  id: str,
  website: z.url().nullable(),
  logo: str.nullable(),
});
export const schema = z.array(
  z.object({
    id: str,
    slug: str,
    title: str,
    company,
    opportunity_type: z.enum([
      "internship",
      "full-time",
      "graduate programme",
      "part-time",
      "contract",
      "freelance",
    ]),
    location: str,
    city: str.nullable(),
    country: str,
    work_mode: z.enum(["hybrid", "remote", "on-site"]),
    experience_level: str,
    salary: z.object({
      min: z.number().nonnegative(),
      max: z.number().nonnegative(),
      currency: str,
      period: z.enum(["month", "year"]),
    }),
    is_paid: z.boolean(),
    duration: str.nullable(),
    skills: arr,
    category: str,
    description: str,
    responsibilities: arr,
    requirements: arr,
    eligibility: arr,
    application_url: z.literal("/demo"),
    application_deadline: z.iso.date(),
    published_at: z.iso.datetime(),
    source: str,
    status: str,
    is_featured: z.boolean(),
  }),
);
export type Job = z.infer<typeof schema>[number];
export const place = (j: Job) => j.location + ", " + j.country;
export const date = (s: string) =>
  new Date(s).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
export function pay(j: Job) {
  const { min, max, currency, period } = j.salary;
  const fmt = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
  return j.is_paid
    ? fmt.format(min) +
        " – " +
        fmt.format(max) +
        "/" +
        (period === "month" ? "mo" : "yr")
    : "Unpaid";
}
export const size = 9;
export const sections = ["opportunities", "internships", "jobs"];
export const subset = (rows: Job[], key: string) =>
  rows.filter((j) =>
    key === "internships"
      ? j.opportunity_type === "internship"
      : key === "jobs"
        ? j.opportunity_type !== "internship"
        : true,
  );
