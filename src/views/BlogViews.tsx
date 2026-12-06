import { AppLink } from '../components/AppLink';
import { type Article, articleHref, articles } from '../content';
import { Markdown } from '../lib/markdown';

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

function ArticleMeta({ article }: { article: Article }) {
  return (
    <p className="muted small">
      {article.draft ? (
        <span className="badge badge-draft">Draft</span>
      ) : (
        article.published && <time dateTime={article.published}>{fmtDate(article.published)}</time>
      )}{' '}
      · {article.type} · {article.tags.join(', ')}
    </p>
  );
}

export function BlogListView({ limit }: { limit?: number }) {
  const list = limit ? articles.slice(0, limit) : articles;
  if (!list.length)
    return <p className="muted">The first articles are being reviewed. Check back soon.</p>;
  return (
    <ul className="article-list">
      {list.map((a) => (
        <li key={a.slug}>
          <AppLink href={articleHref(a.slug)}>{a.title}</AppLink>
          <ArticleMeta article={a} />
          <p>{a.description}</p>
        </li>
      ))}
    </ul>
  );
}

export function ArticleView({ article }: { article: Article }) {
  return (
    <article className="prose">
      <ArticleMeta article={article} />
      <Markdown source={article.body} />
      <p>
        <AppLink href="/blog/">← All articles</AppLink>
      </p>
    </article>
  );
}
