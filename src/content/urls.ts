export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const projectHref = (slug: string) => `/projects/${slug}/`;
export const articleHref = (slug: string) => `/blog/${slug}/`;
