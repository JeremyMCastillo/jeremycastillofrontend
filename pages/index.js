import React, { useContext } from "react";
import Articles from "../components/articles";
import Layout from "../components/layout";
import Seo from "../components/seo";
import { fetchAll, fetchAPI, fetchGlobal } from "../lib/api";
import { homeLd } from "../lib/structured-data";
import { GlobalContext } from "./_app";

const Home = ({ articles, categories, homepage }) => {
  const globalData = useContext(GlobalContext) || {};
  const siteName = globalData.siteName || "Jeremy Castillo";
  const description =
    homepage?.seo?.metaDescription ||
    globalData.defaultSeo?.metaDescription ||
    homepage?.subtitle ||
    "";
  const seo = {
    ...(homepage?.seo || {}),
    metaDescription: description,
    path: "/",
    structuredData: homeLd({
      siteName,
      description,
      image: globalData.profilePicture,
    }),
  };

  return (
    <Layout categories={categories}>
      <Seo seo={seo} />
      <div className="md:pl-80 bg-slate-50 dark:bg-blue-600 h-full font-chivo pl-8">
        <h1
          className="text-blue-600 dark:text-slate-50 text-7xl sm:text-8xl py-28 pb-2 font-bold"
          dangerouslySetInnerHTML={{ __html: homepage?.hero.title || "" }}
        ></h1>
        <p className="mb-48 block pl-2 pr-2 pt-4">
          {homepage?.subtitle || ""}
        </p>
        <h2 className="text-blue-600 dark:text-slate-50 text-6xl font-bold font-chivo">
          My Work
        </h2>
        <Articles route="projects" articles={articles} />
      </div>
    </Layout>
  );
};

export async function getStaticProps() {
  // Run API calls in parallel
  const [articlesRes, categoriesRes, homepageRes, globalRes] =
    await Promise.all([
      fetchAll("/articles", {
        populate: ["hero", "hero.image", "seo", "seo.shareImage"],
        fields: ["description", "slug", "publishedAt"],
        sort: "publishedAt:desc",
      }),
      fetchAPI("/categories"),
      fetchAPI("/homepage", {
        populate: ["hero", "hero.image", "seo", "seo.shareImage"],
      }),
      fetchGlobal(),
    ]);

  return {
    props: {
      articles: articlesRes.data,
      categories: categoriesRes.data,
      homepage: homepageRes.data,
      globalData: globalRes.data,
    },
  };
}

export default Home;
