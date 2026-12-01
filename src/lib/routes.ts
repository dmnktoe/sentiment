export const articlesPath = '/articles';

export function articlePath(slug: string): string {
  return `${articlesPath}/${slug}`;
}

export function categoryPath(slug: string): string {
  return `${articlesPath}/category/${slug}`;
}

export function tagPath(slug: string): string {
  return `${articlesPath}/tag/${slug}`;
}
