import { useEffect, useState, createContext, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Sun,
  Moon,
  Monitor,
  Menu,
  Search,
  MapPin,
  ChevronDown,
  ArrowUpRight,
  Clock,
  Share2,
  Code2,
  Layers,
  Orbit,
  Triangle,
  Boxes,
  Hexagon,
  Flower,
  Command,
  Waves,
  BriefcaseBusiness,
  GraduationCap,
  Globe2,
} from "lucide-react";
import { type Job, date, pay, place, subset, size, sections } from "./data";
import Docs from "./Docs";
import Explorer from "./Explorer";
export const caps = (s: string) =>
  s.replace(/(^|[ -])\w/g, (c) => c.toUpperCase());
export const unique = (a: string[]) => Array.from(new Set(a)).sort();
const Saves = createContext({
  ids: [] as string[],
  toggle: (_id: string) => {},
});
function Brand() {
  return (
    <Link className="brand flex items-center gap-2" to="/">
      <svg width="36" height="36" viewBox="0 0 36 36" fill="currentColor">
        <path d="M2 11 18 2l16 9-16 9Z" />
        <path d="m2 18 4-2.3 12 6.7 12-6.7 4 2.3-16 9Z" />
        <path d="m2 25 4-2.3 12 6.7 12-6.7 4 2.3-16 9Z" />
      </svg>
      <span>
        Opportunity<b>Hub</b>
      </span>
    </Link>
  );
}
const nav = [
  ["", "Home"],
  ["opportunities", "Explore"],
  ["internships", "Internships"],
  ["jobs", "Jobs"],
  ["developers", "Developers"],
];
function Header({ page }: { page: string }) {
  const [menu, setMenu] = useState(false),
    [theme, setTheme] = useState("System");
  useEffect(() => {
    setTheme(localStorage.theme || "System");
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () =>
      document.documentElement.classList.toggle(
        "dark",
        localStorage.theme === "Dark" ||
          ((localStorage.theme || "System") === "System" && media.matches),
      );
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const Icon = theme === "Dark" ? Moon : theme === "System" ? Monitor : Sun;
  const count = useContext(Saves).ids.length;
  return (
    <header>
      <div className="wrap flex items-center justify-between">
        <Brand />
        <nav className={menu ? "open" : ""}>
          {nav.map(([k, v]) => (
            <Link
              onClick={() => setMenu(false)}
              key={k}
              className={page === k ? "active" : ""}
              to={"/" + k}
            >
              {v}
            </Link>
          ))}
        </nav>
        <div className="flex gap-4 items-center">
          <Link aria-label="Saved opportunities" className="saved" to="/saved">
            <Bookmark />
            <span>Saved</span>
            {count || ""}
          </Link>
          <label className="theme">
            <Icon />
            <ChevronDown size={14} />
            <select
              aria-label="Theme"
              value={theme}
              onChange={(e) => {
                const t = e.target.value;
                setTheme(t);
                localStorage.theme = t;
                document.documentElement.classList.toggle(
                  "dark",
                  t === "Dark" ||
                    (t === "System" &&
                      matchMedia("(prefers-color-scheme:dark)").matches),
                );
              }}
            >
              {["Light", "Dark", "System"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <button
            className="menu"
            aria-label="Menu"
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>
        </div>
      </div>
    </header>
  );
}
function Logo({ j }: { j: Job }) {
  const n = (Number(j.company.id.slice(-3)) - 1) % 8,
    I = [Orbit, Triangle, Layers, Boxes, Hexagon, Flower, Command, Waves][n];
  return (
    <div
      aria-hidden="true"
      className="logo"
      style={{
        background: [
          "#315afa",
          "#171920",
          "#09ab80",
          "#7c47ef",
          "#ec7433",
          "#df427d",
          "#157da2",
          "#8750dc",
        ][n],
      }}
    >
      <I size={29} strokeWidth={2.4} />
    </div>
  );
}
function Save({ j }: { j: Job }) {
  const { ids, toggle } = useContext(Saves),
    on = ids.includes(j.id);
  return (
    <button
      className="save"
      aria-label={(on ? "Remove " : "Save ") + j.title}
      aria-pressed={on}
      onClick={() => toggle(j.id)}
    >
      <Bookmark size={21} fill={on ? "currentColor" : "none"} />
    </button>
  );
}
function Facts({ j }: { j: Job }) {
  return (
    <>
      <div className="facts">
        <strong>
          {j.opportunity_type === "internship" ? "Stipend" : "Salary"}
        </strong>
        <span
          className={
            j.opportunity_type === "internship"
              ? "salary-range stipend"
              : "salary-range salary"
          }
        >
          {pay(j)}
        </span>
        <strong>Location</strong>
        <span className="opportunity-location location">{place(j)}</span>
      </div>
      <div className="tags">
        <span className="opportunity-type">{caps(j.opportunity_type)}</span>
        <span>{caps(j.work_mode)}</span>
        <span>{j.duration || caps(j.experience_level)}</span>
      </div>
    </>
  );
}
export function Card({ j }: { j: Job }) {
  return (
    <article
      className="opportunity-card"
      data-testid="opportunity-card"
      data-job-id={j.id}
      data-company={j.company.name}
      data-location={place(j)}
      data-category={j.category}
      data-opportunity-type={j.opportunity_type}
    >
      <div className="flex items-start gap-3">
        <Logo j={j} />
        <div className="grow">
          <small className="role-label">Role</small>
          <h2 className="opportunity-title role">
            <Link className="opportunity-link" to={"/opportunities/" + j.slug}>
              {j.title}
            </Link>
          </h2>
          <span className="company-name">{j.company.name}</span>
          <small className="demo">Demo</small>
        </div>
        <Save j={j} />
      </div>
      <Facts j={j} />
      <div className="skills">{j.skills.join(" · ")}</div>
      <div className="dates">
        <time className="posted-date" dateTime={j.published_at}>
          Posted {date(j.published_at)}
        </time>
        <time
          className="application-deadline"
          dateTime={j.application_deadline}
        >
          Apply by {date(j.application_deadline)}
        </time>
      </div>
    </article>
  );
}
export function Grid({ rows }: { rows: Job[] }) {
  return (
    <div className="cards">
      {rows.map((j) => (
        <Card j={j} key={j.id} />
      ))}
    </div>
  );
}
export function Group({
  rows,
  title,
  url,
}: {
  rows: Job[];
  title: string;
  url: string;
}) {
  return (
    <section className="wrap">
      <div className="heading">
        <h2>{title}</h2>
        <Link to={url}>
          View all <ArrowRight size={17} />
        </Link>
      </div>
      <Grid rows={rows.slice(0, 3)} />
    </section>
  );
}
function Home({ rows }: { rows: Job[] }) {
  const go = useNavigate();
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <h1>
            Find your next
            <br />
            <em>opportunity.</em>
          </h1>
          <p>Discover internships and jobs in India and around the world.</p>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              const p = new URLSearchParams();
              new FormData(e.currentTarget).forEach((v, k) => {
                if (v) p.set(k, String(v));
              });
              go("/opportunities?" + p);
            }}
          >
            <label>
              <Search />
              <input
                name="q"
                aria-label="Search"
                placeholder="Job title, company, or skill"
              />
            </label>
            <label>
              <MapPin />
              <input
                name="where"
                aria-label="Location"
                list="places"
                placeholder="City, country, or remote"
              />
              <datalist id="places">
                {unique(rows.flatMap((j) => [j.location, j.country])).map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </datalist>
            </label>
            <button className="primary">
              Search <ArrowRight size={18} />
            </button>
          </form>
          <div className="popular">
            Popular:
            {["React", "Python", "Data Science", "UI/UX", "Remote"].map((x) => (
              <Link key={x} to={"/opportunities?q=" + encodeURIComponent(x)}>
                {x}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <Group
        title="Featured opportunities"
        rows={rows.filter((j) => j.is_featured)}
        url="/opportunities?featured=yes"
      />
      <section className="wrap categories">
        {[
          ["Internships", GraduationCap, "/internships"],
          ["Jobs", BriefcaseBusiness, "/jobs"],
          ["Remote worldwide", Globe2, "/opportunities?country=Worldwide"],
        ].map(([label, I, path]) => (
          <Link key={String(label)} to={String(path)}>
            <I />
            {String(label)}
            <ArrowUpRight />
          </Link>
        ))}
      </section>
      {[
        ["Latest internships", "internships"],
        ["Latest jobs", "jobs"],
      ].map(([title, key]) => (
        <Group
          key={key}
          title={title}
          rows={subset(rows, key)}
          url={"/" + key}
        />
      ))}
      {["Remote", "India", "International"].map((name, i) => (
        <Group
          key={name}
          title={name + " opportunities"}
          rows={rows.filter((j) =>
            i === 0
              ? j.work_mode === "remote"
              : i === 1
                ? j.country === "India"
                : !["India", "Worldwide"].includes(j.country),
          )}
          url={
            "/opportunities?" +
            ["work_mode=remote", "country=India", "region=international"][i]
          }
        />
      ))}
      {["Companies", "Skills", "Categories"].map((name, i) => {
        const items = rows.flatMap((j) =>
          i === 0 ? [j.company.name] : i === 1 ? j.skills : [j.category],
        );
        return (
          <section key={name} className="wrap">
            <h2>
              {i === 2 ? "Browse categories" : "Popular " + name.toLowerCase()}
            </h2>
            <div className="chips">
              {unique(items)
                .sort(
                  (a, b) =>
                    items.filter((v) => v === b).length -
                    items.filter((v) => v === a).length,
                )
                .slice(0, i === 2 ? 99 : 8)
                .map((x) => (
                  <Link
                    key={x}
                    to={"/opportunities?q=" + encodeURIComponent(x)}
                  >
                    {x}
                  </Link>
                ))}
            </div>
          </section>
        );
      })}
      <section className="wrap promo">
        <Code2 />
        <h2>Practice web scraping</h2>
        <p>
          {rows.length} demo opportunities across{" "}
          {
            unique(rows.map((j) => j.country).filter((x) => x !== "Worldwide"))
              .length
          }{" "}
          countries and {unique(rows.map((j) => j.company.id)).length} fictional
          companies.
        </p>
        <Link className="primary" to="/developers">
          Developer playground <ArrowRight />
        </Link>
      </section>
    </>
  );
}
function Detail({ j, rows }: { j: Job; rows: Job[] }) {
  const [msg, set] = useState("");
  return (
    <>
      <section className="wrap detail">
        <Link to="/opportunities">← All opportunities</Link>
        <div className="flex gap-4 items-center mt-6">
          <Logo j={j} />
          <div className="grow">
            <small>Fictional demo listing</small>
            <h1 className="role">{j.title}</h1>
            {j.company.name}
          </div>
          <Save j={j} />
        </div>
        <Facts j={j} />
        <p>
          {caps(j.experience_level)} · {j.skills.join(" · ")}
        </p>
        <p>
          Published {date(j.published_at)} · Apply by{" "}
          {date(j.application_deadline)}
        </p>
        <div className="flex gap-4 items-center flex-wrap">
          <a className="primary" href={j.application_url}>
            Apply Now <ArrowUpRight />
          </a>
          <button
            className="saved"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href);
                set("Link copied");
              } catch {
                set(location.href);
              }
            }}
          >
            <Share2 />
            Share
          </button>
          <small role="status">{msg}</small>
        </div>
        <h2>Description</h2>
        <p>{j.description}</p>
        {(["responsibilities", "requirements", "eligibility"] as const).map(
          (k) => (
            <div key={k}>
              <h2>{caps(k)}</h2>
              <ul>
                {j[k].map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
          ),
        )}
      </section>
      <Group
        title="Related opportunities"
        rows={rows.filter((v) => v.category === j.category && v.id !== j.id)}
        url={"/opportunities?category=" + encodeURIComponent(j.category)}
      />
    </>
  );
}
export default function App({ rows }: { rows: Job[] }) {
  const { pathname } = useLocation(),
    [, page, slug, num] = pathname.split("/"),
    [ids, set] = useState<string[]>([]);
  const j = rows.find((v) => v.slug === slug),
    saved = rows.filter((v) => ids.includes(v.id));
  useEffect(() => {
    set(JSON.parse(localStorage.saved || "[]"));
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      (j?.title || caps(page || "Find your next opportunity")) +
      " | OpportunityHub";
  }, [pathname]);
  return (
    <Saves.Provider
      value={{
        ids,
        toggle: (id) => {
          const next = ids.includes(id)
            ? ids.filter((x) => x !== id)
            : [...ids, id];
          localStorage.saved = JSON.stringify(next);
          set(next);
        },
      }}
    >
      <Header key={pathname} page={page} />
      <main>
        {page === "" ? (
          <Home rows={rows} />
        ) : page === "developers" ? (
          <Docs sample={rows[0]} />
        ) : page === "demo" ? (
          <section className="wrap">
            <h1>Demo application</h1>
            <p>
              This fictional vacancy accepts no applications. No information was
              collected.
            </p>
            <Link to="/opportunities">Browse opportunities</Link>
          </section>
        ) : page === "saved" ? (
          <section className="wrap">
            <h1>Saved opportunities</h1>
            {saved.length ? (
              <Grid rows={saved} />
            ) : (
              <p>
                No bookmarks yet.{" "}
                <Link to="/opportunities">Explore opportunities</Link>
              </p>
            )}
          </section>
        ) : j ? (
          <Detail key={j.id} j={j} rows={rows} />
        ) : sections.includes(page) && (!slug || slug === "page") ? (
          <Explorer rows={rows} page={page} initial={Number(num) || 1} />
        ) : (
          <section className="wrap">Page not found</section>
        )}
      </main>
      <footer>
        <div className="wrap flex justify-between gap-5 flex-wrap">
          <Brand />
          <span>
            All opportunities and companies are fictional demonstrations.
          </span>
          <Link to="/developers">Developer playground</Link>
        </div>
      </footer>
    </Saves.Provider>
  );
}
