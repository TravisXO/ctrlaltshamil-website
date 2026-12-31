export interface Post {
  slug: string;
  title: string;
  summary: string;
  /** ISO date, e.g. "2027-01-31". */
  date: string;
}

// No posts yet. While this is empty the blog asks search engines not to list
// it, and it stays out of the sitemap; both switch on with the first post.
export const POSTS: Post[] = [];
