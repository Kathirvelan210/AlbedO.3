import { useEffect } from 'react';
import { SITE_NAME, SITE_URL } from '../config/site';

export default function SEO({ title, description, canonicalUrl, keywords = [] }) {
  useEffect(() => {
    // 1. Page Title
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Free tools. Zero friction.`;
    document.title = fullTitle;

    // Helper to manage meta tag updates
    const setMetaTag = (attr, name, value) => {
      let element = document.querySelector(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', value);
    };

    // Helper to manage link tag updates
    const setLinkTag = (rel, href) => {
      let element = document.querySelector(`link[rel="${rel}"]`);
      if (!element) {
        element = document.createElement('link');
        element.setAttribute('rel', rel);
        document.head.appendChild(element);
      }
      element.setAttribute('href', href);
    };

    // 2. Meta description
    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
      setMetaTag('name', 'twitter:description', description);
    }

    // 3. Keywords
    if (keywords.length > 0) {
      setMetaTag('name', 'keywords', keywords.join(', '));
    }

    // 4. Social Card Titles
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('name', 'twitter:title', fullTitle);

    // 5. Canonical Links
    const finalUrl = canonicalUrl ? `${SITE_URL}${canonicalUrl}` : window.location.href;
    setLinkTag('canonical', finalUrl);
    setMetaTag('property', 'og:url', finalUrl);

    // 6. Default Meta Structures
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('property', 'og:site_name', SITE_NAME);

  }, [title, description, canonicalUrl, keywords]);

  return null;
}
