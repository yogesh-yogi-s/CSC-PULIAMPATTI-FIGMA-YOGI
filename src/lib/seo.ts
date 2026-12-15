import { useEffect } from 'react';

export type SeoConfig = {
  title: string;
  description: string;
  path?: string;
  keywords?: string;
  robots?: string;
  schema?: object;
};

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function useSeo({
  title,
  description,
  path = '/',
  keywords,
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  schema,
}: SeoConfig) {
  useEffect(() => {
    document.title = title;
    const base = __CSC_SITE_URL__.replace(/\/+$/, '');
    const url = `${base}${path}`;
    const image = `${base}/og-cover.png`;
    setMeta('name', 'description', description);
    if (keywords) setMeta('name', 'keywords', keywords);
    setMeta('name', 'robots', robots);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', 'CSC Computer Education · Puliampatti');
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:alt', 'CSC Computer Education in Puliampatti, Tamil Nadu');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:image', image);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    const existing = document.getElementById('dynamic-jsonld');
    if (schema) {
      const script = existing ?? document.createElement('script');
      script.id = 'dynamic-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(schema);
      if (!existing) document.head.appendChild(script);
    } else if (existing) {
      existing.remove();
    }
  }, [title, description, path, keywords, robots, schema]);
}
