import Moment from "react-moment";
import ReactMarkdown from "react-markdown";

import Seo from "../../components/seo";
import Layout from "../../components/layout";

import { fetchAll, fetchAPI, fetchGlobal } from "../../lib/api";
import { getStrapiMedia } from "../../lib/media";
import { articleLd, breadcrumbLd } from "../../lib/structured-data";
import { toDescription } from "../../lib/site";
import { GlobalContext } from "../../pages/_app";
import { useContext } from "react";

const Post = ({ post, categories }) => {
  const { defaultSeo, siteName } = useContext(GlobalContext) || {};
  const hero = post?.hero || {};
  const title = hero.title || post.seo?.metaTitle || post.slug;
  const imageUrl = getStrapiMedia(hero.image);
  const path = `/blog/${post.slug}`;
  const shareImage = post.seo?.shareImage?.url
    ? post.seo.shareImage
    : hero.image?.url
      ? hero.image
      : defaultSeo?.shareImage;
  const description = toDescription(
    post.seo?.metaDescription || post.description,
  );

  const seo = {
    metaTitle: post.seo?.metaTitle || title,
    metaDescription: description,
    shareImage,
    path,
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    structuredData: [
      articleLd({
        type: "BlogPosting",
        path,
        title,
        description,
        image: shareImage,
        publishedTime: post.publishedAt,
        modifiedTime: post.updatedAt,
        authorName: post.writer?.name,
        siteName,
      }),
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Blog", path: "/blog" },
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
          className="h-[400px] md:h-[600px] uk-flex uk-flex-center uk-flex-middle uk-background-cover uk-light uk-padding m-0 pl-16 md:pl-80"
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

  const writerPicture = post.writer?.picture;

  return (
    <Layout categories={categories.data}>
      <Seo seo={seo} />
      {banner()}
      <article className="post uk-section h-full pl-12 pr-12 md:pl-80 bg-slate-50 dark:bg-blue-600">
        <div className="uk-container uk-container-small">
          <ReactMarkdown>{post.content}</ReactMarkdown>
          <hr className="uk-divider-small" />
          <div className="uk-grid-small uk-flex-left" data-uk-grid="true">
            <div>
              {writerPicture?.url && (
                <img
                  src={getStrapiMedia(writerPicture)}
                  alt={writerPicture.alternativeText || post.writer.name || ""}
                  style={{
                    position: "static",
                    borderRadius: "20%",
                    height: 60,
                  }}
                />
              )}
            </div>
            <div className="uk-width-expand">
              <p className="uk-margin-remove-bottom">By {post.writer?.name}</p>
              <p className="uk-text-meta uk-margin-remove-top">
                <Moment format="MMM Do YYYY">{post.publishedAt}</Moment>
              </p>
            </div>
          </div>
        </div>
      </article>
    </Layout>
  );
};

export async function getStaticPaths() {
  const posts = await fetchAll("/posts", { fields: ["slug"] });

  return {
    paths: posts.data.map((post) => ({
      params: {
        slug: post.slug,
      },
    })),
    fallback: false,
  };
}
export async function getStaticProps({ params }) {
  const postsRes = await fetchAPI("/posts", {
    filters: {
      slug: params.slug,
    },
    populate: [
      "hero",
      "hero.image",
      "writer",
      "seo",
      "seo.shareImage",
    ],
  });
  const categoriesRes = await fetchAPI("/categories");
  const globalRes = await fetchGlobal();

  return {
    props: {
      post: postsRes.data[0],
      categories: categoriesRes,
      globalData: globalRes.data,
    },
  };
}

export default Post;
