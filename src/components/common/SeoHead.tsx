import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface SeoHeadProps {
  title: string;
  description: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  noIndex = false,
  jsonLd = null,
}) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle = `${title} | Maison de Curry – Downtown Dubai`;
    document.title = fullTitle;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) {
        el.setAttribute('content', content);
      }
    };

    updateMeta('meta[name="description"]', description);
    updateMeta('meta[property="og:title"]', fullTitle);
    updateMeta('meta[property="og:description"]', description);
    updateMeta('meta[name="twitter:title"]', fullTitle);
    updateMeta('meta[name="twitter:description"]', description);

    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = noIndex ? 'noindex, nofollow' : 'index, follow';

    const canonicalUrl = `${window.location.origin}${pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [title, description, pathname, noIndex]);

  useEffect(() => {
    const scriptId = 'mdc-page-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    if (!jsonLd) return;
    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [jsonLd]);

  return null;
};
