import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Copy, Share2 } from 'lucide-react';
import { BRAND } from '../brand.js';
import { BLOG_CATEGORIES, BLOG_POSTS } from './posts.js';
import './Blog.css';

function currentFilters() {
  const params = new URLSearchParams(window.location.search);
  const requestedCategory = params.get('category');
  return {
    query: params.get('q') ?? '',
    category: BLOG_CATEGORIES.includes(requestedCategory) ? requestedCategory : 'All',
  };
}

function readingTime(post) {
  const words = post.content.reduce((total, block) => total + (block.text ?? block.items?.join(' ') ?? '').split(/\s+/).filter(Boolean).length, 0);
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

function setMetaContent(selector, content) {
  const meta = document.querySelector(selector);
  if (!meta) return null;
  const previous = meta.getAttribute('content');
  meta.setAttribute('content', content);
  return () => {
    if (previous === null) meta.removeAttribute('content');
    else meta.setAttribute('content', previous);
  };
}

function usePageMetadata(post) {
  useEffect(() => {
    const previousTitle = document.title;
    const title = post ? `${post.title} | ${BRAND.name} Journal` : `${BRAND.name} Journal`;
    const description = post?.excerpt
      ?? 'Illustrative FitnessAI articles on sleep, recovery, activity, and everyday health context.';
    document.title = title;
    const cleanups = [
      setMetaContent('meta[name="description"]', description),
      setMetaContent('meta[property="og:title"]', title),
      setMetaContent('meta[property="og:description"]', description),
      setMetaContent('meta[property="og:type"]', post ? 'article' : 'website'),
      setMetaContent('meta[name="twitter:title"]', title),
      setMetaContent('meta[name="twitter:description"]', description),
    ].filter(Boolean);

    return () => {
      document.title = previousTitle;
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [post]);
}

function InternalLink({ href, onNavigate, className, children, ...props }) {
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(href);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

function BlogHeader({ onNavigate }) {
  return (
    <header className="blog-header">
      <a className="blog-skip-link" href="#main-content">Skip to content</a>
      <InternalLink className="blog-brand" href="/" onNavigate={onNavigate}>
        <span className="blog-brand__mark" aria-hidden="true"><BookOpen size={19} /></span>
        <span>{BRAND.name}<small>Journal</small></span>
      </InternalLink>
      <nav className="blog-header__nav" aria-label="Journal navigation">
        <InternalLink href="/" onNavigate={onNavigate}>Home</InternalLink>
        <InternalLink href="/blog" onNavigate={onNavigate} aria-current="page">Journal</InternalLink>
      </nav>
    </header>
  );
}

function BlogFooter({ onNavigate }) {
  return (
    <footer className="blog-footer">
      <InternalLink href="/" onNavigate={onNavigate}>{BRAND.name}</InternalLink>
      <span>Sample editorial content · For general information only</span>
    </footer>
  );
}

function BlogIndex({ onNavigate }) {
  const initialFilters = currentFilters();
  const [query, setQuery] = useState(initialFilters.query);
  const [category, setCategory] = useState(initialFilters.category);

  useEffect(() => {
    const syncFromHistory = () => {
      const filters = currentFilters();
      setQuery(filters.query);
      setCategory(filters.category);
    };
    window.addEventListener('popstate', syncFromHistory);
    return () => window.removeEventListener('popstate', syncFromHistory);
  }, []);

  const updateUrl = (nextQuery, nextCategory) => {
    const url = new URL(window.location.href);
    const normalizedQuery = nextQuery.trim();
    if (normalizedQuery) url.searchParams.set('q', normalizedQuery);
    else url.searchParams.delete('q');
    if (nextCategory !== 'All') url.searchParams.set('category', nextCategory);
    else url.searchParams.delete('category');
    const search = url.searchParams.toString();
    window.history.replaceState(window.history.state, '', `${url.pathname}${search ? `?${search}` : ''}${url.hash}`);
  };

  const filteredPosts = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return BLOG_POSTS.filter((post) => {
      const matchesCategory = category === 'All' || post.category === category;
      const searchableText = `${post.title} ${post.excerpt} ${post.category}`.toLocaleLowerCase();
      return matchesCategory && (!search || searchableText.includes(search));
    });
  }, [category, query]);

  const updateQuery = (value) => {
    setQuery(value);
    updateUrl(value, category);
  };

  const updateCategory = (value) => {
    setCategory(value);
    updateUrl(query, value);
  };

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    updateUrl('', 'All');
  };

  return (
    <>
      <BlogHeader onNavigate={onNavigate} />
      <main className="blog-main" id="main-content">
        <section className="blog-intro" aria-labelledby="blog-title">
          <p className="blog-eyebrow">FITNESSAI JOURNAL · SAMPLE EDITION</p>
          <h1 id="blog-title">Health, in context.</h1>
          <p className="blog-intro__copy">
            Explore sample articles about everyday routines, connected devices, and the signals that shape a day.
          </p>
          <p className="blog-sample-note">
            <strong>Illustrative content:</strong> posts are examples for this preview and should be reviewed before publication.
            They are not medical advice.
          </p>
        </section>

        <section className="blog-library" aria-labelledby="blog-library-title">
          <div className="blog-library__heading">
            <div>
              <p className="blog-eyebrow">THE LIBRARY</p>
              <h2 id="blog-library-title">Stories for a clearer picture</h2>
            </div>
            <span className="blog-library__count">{BLOG_POSTS.length} sample articles</span>
          </div>

          <form className="blog-filters" role="search" onSubmit={(event) => event.preventDefault()}>
            <div className="blog-search">
              <label htmlFor="blog-search">Search articles</label>
              <input
                autoComplete="off"
                id="blog-search"
                name="q"
                onChange={(event) => updateQuery(event.target.value)}
                placeholder="Try sleep or activity"
                type="search"
                value={query}
              />
            </div>
            <div className="blog-category-filter">
              <label htmlFor="blog-category">Topic</label>
              <select
                id="blog-category"
                name="category"
                onChange={(event) => updateCategory(event.target.value)}
                value={category}
              >
                {BLOG_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
          </form>

          <p className="blog-results" aria-live="polite">
            {filteredPosts.length === 0
              ? 'No sample articles match these filters.'
              : `Showing ${filteredPosts.length} of ${BLOG_POSTS.length} sample articles.`}
          </p>

          {filteredPosts.length > 0 ? (
            <div className="blog-grid">
              {filteredPosts.map((post, index) => (
                <article className={`blog-card blog-card--tone-${index % 4}`} key={post.slug}>
                  <InternalLink
                    className="blog-card__link"
                    href={`/blog/${post.slug}`}
                    onNavigate={onNavigate}
                  >
                    <span className="blog-card__art" aria-hidden="true">
                      <span className="blog-card__art-mark">{String(index + 1).padStart(2, '0')}</span>
                      <span className="blog-card__art-orbit" />
                      <span className="blog-card__art-topic">{post.category}</span>
                    </span>
                    <span className="blog-card__body">
                      <span className="blog-card__meta">
                        <time dateTime={post.publishedAt}>
                          {new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })
                            .format(new Date(`${post.publishedAt}T12:00:00`))}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span>{readingTime(post)}</span>
                      </span>
                      <span className="blog-card__title">{post.title}</span>
                      <span className="blog-card__excerpt">{post.excerpt}</span>
                      <span className="blog-card__author">{post.author.name} · Sample content</span>
                      <span className="blog-card__read">Read article <ArrowRight size={15} aria-hidden="true" /></span>
                    </span>
                  </InternalLink>
                </article>
              ))}
            </div>
          ) : (
            <div className="blog-empty">
              <p>Try a different search or choose another topic.</p>
              <button type="button" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}
        </section>
      </main>
      <BlogFooter onNavigate={onNavigate} />
    </>
  );
}

function BlogArticle({ post, onNavigate }) {
  const [shareMessage, setShareMessage] = useState('');
  const [showShareUrl, setShowShareUrl] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const shareUrlRef = useRef(null);

  useEffect(() => {
    const updateProgress = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setReadProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  const copyLink = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable.');
      await navigator.clipboard.writeText(window.location.href);
      setShowShareUrl(false);
      setShareMessage('Article link copied.');
    } catch (error) {
      if (error instanceof Error) console.error('Unable to copy the article link.', error);
      setShowShareUrl(true);
      setShareMessage('Copy the link from the field below.');
      window.setTimeout(() => {
        shareUrlRef.current?.focus();
        shareUrlRef.current?.select();
      }, 0);
    }
  };

  const shareArticle = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: post.title, text: post.excerpt, url: window.location.href });
        setShareMessage('Share options opened.');
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          setShareMessage('Sharing cancelled.');
          return;
        }
        if (error instanceof Error) console.error('Unable to open the share dialog.', error);
      }
    }
    await copyLink();
  };

  return (
    <>
      <div className="blog-reading-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${readProgress})` }} />
      </div>
      <BlogHeader onNavigate={onNavigate} />
      <main className="blog-main blog-article" id="main-content">
        <InternalLink className="blog-back-link" href="/blog" onNavigate={onNavigate}>
          <ArrowLeft size={16} aria-hidden="true" /> All articles
        </InternalLink>
        <article>
          <header className="blog-article__header">
            <p className="blog-eyebrow">{post.category} · FITNESSAI JOURNAL</p>
            <h1>{post.title}</h1>
            <p className="blog-article__dek">{post.excerpt}</p>
            <div className="blog-article__byline">
              <span className="blog-author-mark" aria-hidden="true">F</span>
              <span><strong>{post.author.name}</strong><small>{post.author.role}</small></span>
              <span className="blog-article__date">
                <time dateTime={post.publishedAt}>
                  {new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' })
                    .format(new Date(`${post.publishedAt}T12:00:00`))}
                </time>
                <small>{readingTime(post)}</small>
              </span>
            </div>
          </header>

          <div className="blog-article__art" aria-hidden="true">
            <span className="blog-article__art-orbit" />
            <span className="blog-article__art-label">FITNESSAI · SAMPLE ARTICLE</span>
          </div>

          <div className="blog-article__layout">
            <div className="blog-article__content">
              {post.content.map((block, index) => {
                if (block.type === 'heading') return <h2 key={`${block.text}-${index}`}>{block.text}</h2>;
                if (block.type === 'paragraph') return <p key={`${block.text}-${index}`}>{block.text}</p>;
                if (block.type === 'list') return <ul key={`list-${index}`}>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
                if (block.type === 'quote') return <blockquote key={`quote-${index}`}>{block.text}</blockquote>;
                return <p className="blog-article__disclaimer" key={`callout-${index}`}>{block.text}</p>;
              })}
            </div>
            <aside className="blog-share" aria-label="Article actions">
              <h2>Share this article</h2>
              <p>Send this sample article to someone who may find it useful.</p>
              <button className="blog-share__button" type="button" onClick={shareArticle}>
                <Share2 size={16} aria-hidden="true" /> Share article
              </button>
              <button className="blog-share__copy" type="button" onClick={copyLink}>
                {shareMessage === 'Article link copied.'
                  ? <Check size={15} aria-hidden="true" />
                  : <Copy size={15} aria-hidden="true" />}
                Copy link
              </button>
              <p className="blog-share__status" aria-live="polite">{shareMessage}</p>
              {showShareUrl && (
                <label className="blog-share__fallback">
                  Shareable link
                  <input ref={shareUrlRef} readOnly value={window.location.href} />
                </label>
              )}
            </aside>
          </div>
        </article>
      </main>
      <BlogFooter onNavigate={onNavigate} />
    </>
  );
}

function BlogNotFound({ onNavigate }) {
  return (
    <>
      <BlogHeader onNavigate={onNavigate} />
      <main className="blog-main blog-not-found">
        <p className="blog-eyebrow">ARTICLE NOT FOUND</p>
        <h1>This story is not available.</h1>
        <p>It may have moved, or the link may be incorrect.</p>
        <InternalLink className="blog-primary-link" href="/blog" onNavigate={onNavigate}>
          Browse the journal <ArrowRight size={16} aria-hidden="true" />
        </InternalLink>
      </main>
      <BlogFooter onNavigate={onNavigate} />
    </>
  );
}

export default function BlogPage({ pathname, onNavigate }) {
  const slug = pathname.split('/').filter(Boolean)[1];
  const post = slug ? BLOG_POSTS.find((item) => item.slug === slug) : null;
  const isArticleRoute = Boolean(slug);
  usePageMetadata(isArticleRoute ? post ?? null : null);

  if (isArticleRoute && !post) return <BlogNotFound onNavigate={onNavigate} />;
  if (post) return <BlogArticle key={post.slug} post={post} onNavigate={onNavigate} />;
  return <BlogIndex onNavigate={onNavigate} />;
}
