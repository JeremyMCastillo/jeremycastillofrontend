import { fetchAll, fetchAPI, fetchGlobal } from "../../lib/api";
import Articles from "../../components/articles";
import Layout from "../../components/layout";
import Seo from "../../components/seo";
import { breadcrumbLd } from "../../lib/structured-data";

export default function index({ articles, categories }) {
  const seo = {
    metaTitle: "Projects",
    metaDescription:
      "Software projects by Jeremy Castillo, from web and enterprise apps to games.",
    path: "/projects",
    structuredData: breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Projects", path: "/projects" },
    ]),
  };

  return (
    <Layout categories={categories}>
      <Seo seo={seo} />
      <div className="min-h-screen bg-slate-50 px-6 dark:bg-blue-600 sm:px-8 md:pl-80 md:pr-12">
        <h1 className="pt-24 pb-0 font-chivo text-5xl font-bold text-blue-600 dark:text-slate-50 sm:text-6xl">
          Projects
        </h1>
        <Articles route="projects" articles={articles} />
      </div>
    </Layout>
  );
}

export async function getStaticProps() {
  const articlesRes = await fetchAll("/articles", {
    populate: ["hero", "hero.image", "seo", "seo.shareImage"],
    sort: "publishedAt:desc",
  });
  const categoriesRes = await fetchAPI("/categories");
  const globalRes = await fetchGlobal();

  return {
    props: {
      articles: articlesRes.data,
      categories: categoriesRes.data,
      globalData: globalRes.data,
    },
  };
}
