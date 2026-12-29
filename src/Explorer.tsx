import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { type Job, place, size, subset } from "./data";
import { Grid, caps, unique } from "./App";
const rates: Record<string, number> = {
  INR: 85,
  USD: 1,
  GBP: 0.78,
  CAD: 1.4,
  EUR: 0.94,
  SGD: 1.35,
  AUD: 1.55,
};
const monthly = (j: Job) =>
  j.salary.max /
  rates[j.salary.currency] /
  (j.salary.period === "year" ? 12 : 1);
export default function Explorer({
  rows,
  page,
  initial,
}: {
  rows: Job[];
  page: string;
  initial: number;
}) {
  const [p] = useSearchParams(),
    go = useNavigate(),
    get = (k: string) => p.get(k) || "";
  const base = "/" + page;
  function change(k: string, v: string) {
    const next = new URLSearchParams(p);
    if (v) next.set(k, v);
    else next.delete(k);
    go(base + (next.size ? "?" + next : ""), { replace: true });
  }
  const list = subset(rows, page);
  const fields: [string, string, (j: Job) => string][] = [
    ["country", "Country", (j) => j.country],
    ["city", "City", (j) => j.city || ""],
    ["opportunity_type", "Type", (j) => j.opportunity_type],
    ["experience_level", "Experience", (j) => j.experience_level],
    ["work_mode", "Work mode", (j) => j.work_mode],
    ["paid", "Compensation", (j) => (j.is_paid ? "paid" : "unpaid")],
    ["category", "Category", (j) => j.category],
    ["duration", "Duration", (j) => j.duration || ""],
    [
      "region",
      "Region",
      (j) =>
        ["India", "Worldwide"].includes(j.country)
          ? j.country
          : "international",
    ],
    ["featured", "Featured", (j) => (j.is_featured ? "yes" : "no")],
  ];
  const match = (s: string, k: string) =>
    get(k)
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((x) => s.toLowerCase().includes(x));
  const filtered = list
    .filter(
      (j) =>
        fields.every(([k, , read]) => !get(k) || read(j) === get(k)) &&
        match(
          [
            j.title,
            j.company.name,
            ...j.skills,
            j.category,
            j.description,
            j.opportunity_type,
            j.work_mode,
            place(j),
            ...j.requirements,
            ...j.responsibilities,
          ].join(" "),
          "q",
        ) &&
        match(place(j), "where") &&
        monthly(j) >= Number(get("min")),
    )
    .sort((a, b) =>
      get("sort") === "salary"
        ? monthly(b) - monthly(a)
        : get("sort") === "deadline"
          ? a.application_deadline.localeCompare(b.application_deadline)
          : b.published_at.localeCompare(a.published_at),
    );
  const pages = Math.ceil(filtered.length / size),
    current = Math.max(1, Math.min(initial, pages));
  return (
    <section className="wrap explorer">
      <h1>{caps(page)}</h1>
      <p>Fictional listings for scraping practice</p>
      <div className="tools">
        <input
          aria-label="Search"
          placeholder="Search titles, companies, skills…"
          value={get("q")}
          onChange={(e) => change("q", e.target.value)}
        />
        <input
          aria-label="Location"
          placeholder="City, country, or remote"
          value={get("where")}
          onChange={(e) => change("where", e.target.value)}
        />
        <select
          aria-label="Sort"
          value={get("sort")}
          onChange={(e) => change("sort", e.target.value)}
        >
          <option value="">Newest first</option>
          <option value="deadline">Earliest deadline</option>
          <option value="salary">Highest salary</option>
        </select>
      </div>
      <details className="filters">
        <summary>
          <SlidersHorizontal size={17} /> Filters{" "}
          {fields
            .filter(([k]) => get(k))
            .map(([k]) => caps(get(k)))
            .join(" · ")}{" "}
          {get("min") && "≥ $" + get("min")}
        </summary>
        <div>
          {fields.map(([k, label, read]) => {
            const options = unique(list.map(read).filter(Boolean));
            return (
              options.length > 1 && (
                <label key={k}>
                  {label}
                  <select
                    aria-label={label}
                    value={get(k)}
                    onChange={(e) => change(k, e.target.value)}
                  >
                    <option value="">All</option>
                    {options.map((v) => (
                      <option value={v} key={v}>
                        {caps(v)}
                      </option>
                    ))}
                  </select>
                </label>
              )
            );
          })}
          <label>
            Min. monthly pay ($)
            <input
              type="number"
              min="0"
              value={get("min")}
              onChange={(e) => change("min", e.target.value)}
            />
          </label>
        </div>
      </details>
      {(get("min") || get("sort") === "salary") && (
        <small>
          Uses top of range per month. Illustrative units per USD — INR 85, GBP
          0.78, EUR 0.94, CAD 1.4, SGD 1.35, AUD 1.55.
        </small>
      )}
      <div className="heading">
        <strong>{filtered.length} results</strong>
        <Link to={base}>Clear filters</Link>
      </div>
      {filtered.length ? (
        <Grid rows={filtered.slice((current - 1) * size, current * size)} />
      ) : (
        <p>No matching opportunities. Try a broader search.</p>
      )}
      <div className="pages">
        {Array.from({ length: pages }, (_, i) => (
          <Link
            key={i}
            aria-current={current === i + 1 ? "page" : undefined}
            to={base + (i ? "/page/" + (i + 1) : "") + (p.size ? "?" + p : "")}
          >
            {i + 1}
          </Link>
        ))}
      </div>
    </section>
  );
}
