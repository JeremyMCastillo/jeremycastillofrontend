import Card from "./card";

const Articles = ({ articles, route, showDates = false }) => {
  return articles && articles.length > 0 ? (
    <div className="grid max-w-5xl grid-cols-1 gap-6 pb-16 pt-6 sm:grid-cols-2">
      {articles.map((article) => (
        <Card
          route={route}
          article={article}
          showDate={showDates}
          key={`article__${article?.slug || ""}`}
        />
      ))}
    </div>
  ) : null;
};

export default Articles;
