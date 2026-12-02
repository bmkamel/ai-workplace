/**
 * G11 S11-06 — SEO structured data generators for JSON-LD.
 * Produces Organization, Course, WebApplication, and FAQ schemas
 * for search engine visibility.
 */

export interface SEOJsonLd {
  type: string;
  jsonLd: Record<string, unknown>;
}

export function organizationSchema(): SEOJsonLd {
  return {
    type: "Organization",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "BMK Career Simulation",
      url: "https://careersimulation.org",
      logo: "https://careersimulation.org/logo.png",
      description: "AI-powered enterprise career simulation platform for professional training",
      sameAs: [],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        availableLanguage: ["English", "Arabic"],
      },
    },
  };
}

export function courseSchema(course: {
  name: string;
  description: string;
  provider?: string;
  language?: string;
}): SEOJsonLd {
  return {
    type: "Course",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Course",
      name: course.name,
      description: course.description,
      provider: {
        "@type": "Organization",
        name: course.provider ?? "BMK Career Simulation",
      },
      inLanguage: course.language ?? "ar",
      isAccessibleForFree: true,
      courseMode: "online",
    },
  };
}

export function webApplicationSchema(): SEOJsonLd {
  return {
    type: "WebApplication",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "BMK Career Simulation",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      inLanguage: ["en", "ar"],
      description: "Enterprise career simulation with AI-powered virtual companies, accounting practice, and professional training",
    },
  };
}

export function faqSchema(items: Array<{ question: string; answer: string }>): SEOJsonLd {
  return {
    type: "FAQPage",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  };
}

export function breadcrumbSchema(items: Array<{ name: string; url: string }>): SEOJsonLd {
  return {
    type: "BreadcrumbList",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: item.url,
      })),
    },
  };
}

export function renderJsonLd(schema: SEOJsonLd): string {
  return JSON.stringify(schema.jsonLd);
}
