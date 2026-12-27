import React from "react";
import Link from "next/link";
import Image from "./image";

const formatDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  // UTC keeps the build and the browser on the same day, so hydration matches.
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
};

const Card = ({ article, route, showDate = false }) => {
  const defaultTitle = "Title Missing";
  article = article || {};
  const hero = article.hero || { image: null };
  const title = hero.title || defaultTitle;
  const image = article?.seo?.shareImage || hero.image;
  const date = showDate ? formatDate(article.publishedAt) : null;

  return (
    <Link
      href={`/${route}/${article?.slug}`}
      className="group flex h-full flex-row overflow-hidden rounded-2xl border-2 border-blue-600 bg-white/40 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 dark:border-slate-50 dark:bg-white/5"
    >
      <div className="relative min-h-[7rem] w-28 shrink-0 self-stretch overflow-hidden bg-blue-600 sm:min-h-[10rem] sm:w-40">
        <Image
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          image={image}
          alt={hero.image?.alternativeText || ""}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 p-4 sm:gap-2 sm:p-5">
        {date && (
          <time
            dateTime={article.publishedAt}
            className="text-xs font-semibold uppercase tracking-wide text-blue-600/70 dark:text-slate-50/70"
          >
            {date}
          </time>
        )}
        <h3 className="m-0 p-0 font-chivo text-lg font-bold leading-snug sm:text-xl text-blue-600 dark:text-slate-50">
          {title}
        </h3>
        {article.description && (
          <p className="m-0 line-clamp-3 text-sm leading-relaxed sm:text-base text-gray-700 dark:text-slate-200">
            {article.description}
          </p>
        )}
      </div>
    </Link>
  );
};

export default Card;
