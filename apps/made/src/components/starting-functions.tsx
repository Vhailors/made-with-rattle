import Link from "next/link";

import { PATHS } from "@/lib/first-proof";

export function StartingFunctions() {
  return (
    <ol className="signs signs--three">
      {PATHS.map((path, index) => (
        <li key={path.slug}>
          <Link className="sign" href={`/first-proof/${path.slug}`}>
            <span className="sign__top">
              <span className="sign__no">{index + 1}</span>
              <span className="sign__title">
                From {path.source.name}, {path.source.license}
              </span>
            </span>
            <span className="sign__fig">{path.name}</span>
            <span className="sign__head">
              {path.does} {path.summary}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
