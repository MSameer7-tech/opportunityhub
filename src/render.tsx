import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { schema, company, subset, sections, size, type Job } from "./data";
import { z } from "zod";
export function generate(
  load: (key: string) => unknown,
  write: (path: string, html: string, j?: Job) => void,
) {
  const rows = schema.parse(load("opportunities"));
  z.array(company).parse(load("companies"));
  for (const key of ["categories", "skills"])
    z.array(z.string()).parse(load(key));
  function page(path: string, j?: Job) {
    write(
      path,
      renderToString(
        <StaticRouter location={path}>
          <App rows={rows} />
        </StaticRouter>,
      ),
      j,
    );
  }
  for (const path of ["/", "/developers", "/saved", "/demo"]) page(path);
  for (const key of sections) {
    const list = subset(rows, key);
    if (JSON.stringify(schema.parse(load(key))) !== JSON.stringify(list))
      throw Error("Inconsistent " + key);
    page("/" + key);
    for (let i = 2; i <= Math.ceil(list.length / size); i++)
      page("/" + key + "/page/" + i);
  }
  for (const j of rows) page("/opportunities/" + j.slug, j);
}
