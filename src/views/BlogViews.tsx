import { AppLink } from '../components/AppLink';
import {
  type Article,
  type ArticleType,
  articleHref,
  articles,
  projectBySlug,
  projectHref,
} from '../content';
import { Markdown } from '../lib/markdown';

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

export const TYPE_LABELS: Record<ArticleType, string> = {
  'deep-dive': 'Technical article',
  devlog: 'Devlog',
  til: 'Note',
};
const SECTIONS: [ArticleType, string][] = [
  ['deep-dive', 'Technical articles'],
  ['devlog', 'Devlogs'],
  ['til', 'Notes'],
];

function ArticleList({ list }: { list: Article[] }) {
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

function ArticleMeta({ article }: { article: Article }) {
  return (
    <p className="muted small">
      {article.draft ? (
        <span className="badge badge-draft">Draft</span>
      ) : (
        article.published && <time dateTime={article.published}>{fmtDate(article.published)}</time>
      )}{' '}
      · {TYPE_LABELS[article.type]} · {article.tags.join(', ')}
    </p>
  );
}

export function BlogListView({ limit }: { limit?: number }) {
  const list = limit ? articles.slice(0, limit) : articles;
  if (!list.length)
    return <p className="muted">The first articles are being reviewed. Check back soon.</p>;
  if (limit) return <ArticleList list={list} />;
  return (
    <div className="prose">
      <p>
        Technical articles and devlogs. Case studies live with each project, under{' '}
        <AppLink href="/projects/">Projects</AppLink>.
      </p>
      {SECTIONS.map(([type, label]) => {
        const ofType = list.filter((a) => a.type === type);
        return ofType.length ? (
          <section key={type}>
            <h3>{label}</h3>
            <ArticleList list={ofType} />
          </section>
        ) : null;
      })}
    </div>
  );
}

export function ArticleView({ article }: { article: Article }) {
  return (
    <article className="prose">
      <ArticleMeta article={article} />
      <Markdown source={article.body} />
      {article.projectIds.length > 0 && (
        <p>
          Case study:{' '}
          {article.projectIds.map((id, i) => (
            <span key={id}>
              {i > 0 && ', '}
              <AppLink href={projectHref(id)}>{projectBySlug(id)?.title ?? id}</AppLink>
            </span>
          ))}
        </p>
      )}
      <p>
        <AppLink href="/blog/">← All articles</AppLink>
      </p>
    </article>
  );
}
