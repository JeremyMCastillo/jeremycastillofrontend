import Moment from "react-moment";
import ReactMarkdown from "react-markdown";

import Seo from "../../components/seo";
import Layout from "../../components/layout";

import { fetchAll, fetchAPI, fetchGlobal } from "../../lib/api";
import { getStrapiMedia } from "../../lib/media";
import { articleLd, breadcrumbLd } from "../../lib/structured-data";
import { toDescription } from "../../lib/site";
import { GlobalContext } from "../_app";
import { useContext } from "react";

const Article = ({ article, categories }) => {
  const { defaultSeo, siteName } = useContext(GlobalContext) || {};
  const hero = article?.hero || {};
  const title = hero.title || article.seo?.metaTitle || article.slug;
  const imageUrl = getStrapiMedia(hero.image);
  const path = `/projects/${article.slug}`;
  const shareImage = article.seo?.shareImage?.url
    ? article.seo.shareImage
    : hero.image?.url
      ? hero.image
      : defaultSeo?.shareImage;
  const description = toDescription(
    article.seo?.metaDescription || article.description,
  );

  const seo = {
    metaTitle: article.seo?.metaTitle || title,
    metaDescription: description,
    shareImage,
    path,
    type: "article",
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    structuredData: [
      articleLd({
        type: "Article",
        path,
        title,
        description,
        image: shareImage,
        publishedTime: article.publishedAt,
        modifiedTime: article.updatedAt,
        authorName: article.author?.name,
        siteName,
      }),
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
        { name: title, path },
      ]),
    ],
  };

  const banner = function () {
    if (imageUrl) {
      return (
        <div
          id="banner"
          role="img"
          aria-label={hero.image?.alternativeText || title}
          className="h-[400px] md:h-[600px] uk-flex uk-flex-center uk-flex-middle uk-background-cover uk-light uk-padding m-0 pl-16 md:pl-80 max-w-full"
          data-src={imageUrl}
          data-srcset={imageUrl}
          data-uk-img
        >
          <h1>{title}</h1>
        </div>
      );
    }
    return (
      <div className="pt-24 pb-4 pl-12 pr-12 md:pl-80 bg-slate-50 dark:bg-blue-600">
        <h1 className="uk-container uk-container-small text-blue-600 dark:text-slate-50 text-4xl sm:text-5xl font-bold font-chivo">
          {title}
        </h1>
      </div>
    );
  };

  const authorPicture = article.author?.picture;

  return (
    <Layout categories={categories.data}>
      <Seo seo={seo} />
      {banner()}
      <article className="post uk-section h-full pl-12 pr-12 md:pl-80 bg-slate-50 dark:bg-blue-600">
        <div className="uk-container uk-container-small">
          <ReactMarkdown>{article.content}</ReactMarkdown>
          <hr className="uk-divider-small" />
          <div className="uk-grid-small uk-flex-left" data-uk-grid="true">
            <div>
              {authorPicture?.url && (
                <img
                  src={getStrapiMedia(authorPicture)}
                  alt={authorPicture.alternativeText || article.author.name || ""}
                  style={{
                    position: "static",
                    borderRadius: "20%",
                    height: 60,
                  }}
                />
              )}
            </div>
            <div className="uk-width-expand">
              <p className="uk-margin-remove-bottom">
                By {article.author?.name}
              </p>
              <p className="uk-text-meta uk-margin-remove-top">
                <Moment format="MMM Do YYYY">{article.publishedAt}</Moment>
              </p>
            </div>
          </div>
        </div>
      </article>
    </Layout>
  );
};

export async function getStaticPaths() {
  const articlesRes = await fetchAll("/articles", { fields: ["slug"] });

  return {
    paths: articlesRes.data.map((article) => ({
      params: {
        slug: article.slug,
      },
    })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const articlesRes = await fetchAPI("/articles", {
    filters: {
      slug: params.slug,
    },
    populate: ["author", "hero", "hero.image", "seo", "seo.shareImage"],
  });
  const categoriesRes = await fetchAPI("/categories");
  const globalRes = await fetchGlobal();

  return {
    props: {
      article: articlesRes.data[0],
      categories: categoriesRes,
      globalData: globalRes.data,
    },
  };
}

export default Article;
