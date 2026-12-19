import { BLOG_CATEGORIES, BLOG_POSTS } from './posts.js';

const wordCount = (post) => post.content.reduce((total, block) => {
  const text = block.text ?? block.items?.join(' ') ?? '';
  return total + text.trim().split(/\s+/).filter(Boolean).length;
}, 0);

export const withReadingTime = (post) => post && ({ ...post, readingTime: `${Math.max(1, Math.ceil(wordCount(post) / 200))} min read` });

const staticPosts = () => BLOG_POSTS.map(withReadingTime);

export async function getPosts({ category = 'All', q = '', page = 1, limit = 12 } = {}) {
  if (import.meta.env.VITE_BLOG_SOURCE === 'api') {
    const params = new URLSearchParams({ category, q, page: String(page), limit: String(limit) });
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/blog/posts?${params}`);
    if (!response.ok) throw new Error('Unable to load blog posts.');
    return response.json();
  }
  const query = q.trim().toLocaleLowerCase();
  const filtered = staticPosts().filter((post) => {
    const categoryMatch = category === 'All' || post.category === category;
    const queryMatch = !query || `${post.title} ${post.excerpt} ${post.tags.join(' ')}`.toLocaleLowerCase().includes(query);
    return categoryMatch && queryMatch;
  });
  const start = (page - 1) * limit;
  return { posts: filtered.slice(start, start + limit), page, limit, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / limit)) };
}

export async function getPostBySlug(slug) {
  if (import.meta.env.VITE_BLOG_SOURCE === 'api') {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/blog/posts/${encodeURIComponent(slug)}`);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Unable to load this article.');
    return withReadingTime(await response.json());
  }
  return withReadingTime(BLOG_POSTS.find((post) => post.slug === slug) ?? null);
}

export async function getCategories() {
  if (import.meta.env.VITE_BLOG_SOURCE === 'api') return (await (await fetch(`${import.meta.env.VITE_API_URL}/api/blog/categories`)).json()).categories;
  return BLOG_CATEGORIES;
}

export async function getRelatedPosts(slug, n = 3) {
  const current = BLOG_POSTS.find((post) => post.slug === slug);
  return staticPosts().filter((post) => post.slug !== slug && post.category === current?.category).slice(0, n);
}
