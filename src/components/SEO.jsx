import { useEffect } from 'react';
import { SITE_NAME, SITE_URL } from '../config/site';

export default function SEO({ title, description, canonicalUrl, keywords = [], faq = [], tool = null, noindex = false }) {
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
    const resolvedPath = canonicalUrl || window.location.pathname;
    const finalUrl = `${SITE_URL}${resolvedPath}`;
    setLinkTag('canonical', finalUrl);
    setMetaTag('property', 'og:url', finalUrl);

    // 6. Default Meta Structures
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('property', 'og:site_name', SITE_NAME);

    // 7. Robots Meta Tag (Dynamic noindex support)
    if (noindex) {
      setMetaTag('name', 'robots', 'noindex, nofollow');
    } else {
      // Restore indexing for standard routes
      setMetaTag('name', 'robots', 'index, follow');
    }

    // 8. Structured Data (JSON-LD)
    const jsonLdElements = [];

    // WebSite Schema
    jsonLdElements.push({
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": SITE_NAME,
      "url": SITE_URL,
      "description": "Free browser-based tools for developers, students, creators, and daily digital tasks."
    });

    if (tool) {
      // WebApplication Schema
      jsonLdElements.push({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": tool.name,
        "description": description || tool.description,
        "url": finalUrl,
        "applicationCategory": tool.category || "Utility",
        "operatingSystem": "All",
        "browserRequirements": "Requires HTML5, CSS3, and JavaScript support.",
        "offers": {
          "@type": "Offer",
          "price": "0.00",
          "priceCurrency": "USD"
        }
      });

      // BreadcrumbList Schema
      jsonLdElements.push({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Home",
            "item": `${SITE_URL}/`
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Tools",
            "item": `${SITE_URL}/tools`
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": tool.name,
            "item": finalUrl
          }
        ]
      });
    }

    // Inject into head
    let scriptTag = document.getElementById('jsonld-schema');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'jsonld-schema';
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }
    scriptTag.innerHTML = JSON.stringify(jsonLdElements);

    return () => {
      const script = document.getElementById('jsonld-schema');
      if (script) {
        script.remove();
      }
    };

  }, [title, description, canonicalUrl, keywords, faq, tool, noindex]);

  return null;
}
