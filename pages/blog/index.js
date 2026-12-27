import { fetchAll, fetchAPI, fetchGlobal } from "../../lib/api";
import Articles from "../../components/articles";
import Layout from "../../components/layout";
import Seo from "../../components/seo";
import { breadcrumbLd } from "../../lib/structured-data";

export default function index({ posts, categories }) {
  const seo = {
    metaTitle: "Blog",
    metaDescription:
      "Posts by Jeremy Castillo on software engineering, platform engineering and side projects.",
    path: "/blog",
    structuredData: breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
    ]),
  };

  return (
    <Layout categories={categories}>
      <Seo seo={seo} />
      <div className="pl-16 md:pl-80 h-full bg-slate-50 dark:bg-blue-600">
        <h1 className="sr-only">Blog</h1>
        <Articles route="blog" articles={posts} />
      </div>
    </Layout>
  );
}

export async function getStaticProps() {
  const postsRes = await fetchAll("/posts", {
    populate: ["hero", "hero.image", "seo", "seo.shareImage"],
    sort: "publishedAt:desc",
  });
  const categoriesRes = await fetchAPI("/categories");
  const globalRes = await fetchGlobal();

  return {
    props: {
      posts: postsRes.data,
      categories: categoriesRes.data,
      globalData: globalRes.data,
    },
  };
}
