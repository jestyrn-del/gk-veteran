// Vite rewrites URLs in HTML and CSS, but not strings passed to React.
export function assetUrl(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}
