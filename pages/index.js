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
      <div className="min-h-screen bg-slate-50 px-6 font-chivo dark:bg-blue-600 sm:px-8 md:pl-80 md:pr-12">
        <h1
          className="pt-24 pb-2 text-5xl font-bold leading-tight text-blue-600 dark:text-slate-50 sm:text-7xl lg:text-8xl"
          dangerouslySetInnerHTML={{ __html: homepage?.hero.title || "" }}
        ></h1>
        <p className="mb-16 block max-w-2xl pt-4 text-lg md:mb-20">
          {homepage?.subtitle || ""}
        </p>
        <h2 className="font-chivo text-4xl font-bold text-blue-600 dark:text-slate-50 sm:text-5xl">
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
