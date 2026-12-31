import { CONTACT } from "@/components/site/contact-data";
import { projectHref, type Project } from "@/components/site/projects-data";
import { SERVICES } from "@/components/site/services-data";
import { SITE_NAME, SITE_URL, jsonLd } from "@/lib/site";

/*
  Facts about the site, the person and the work, written the way Google and AI
  assistants read them. Everything here is also on the pages themselves.
*/

const PERSON = `${SITE_URL}/#shamil`;
const BUSINESS = `${SITE_URL}/#business`;
const WEBSITE = `${SITE_URL}/#website`;

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLd({ "@context": "https://schema.org", ...data }),
      }}
    />
  );
}

const PROFILES = [
  CONTACT.linkedin,
  CONTACT.github,
  CONTACT.facebook,
  CONTACT.instagram,
].filter(Boolean);

const ADDRESS = {
  "@type": "PostalAddress",
  addressLocality: "Lusaka",
  addressCountry: "ZM",
};

/** On every page: who this is and what they offer. */
export function SiteJsonLd() {
  return (
    <JsonLd
      data={{
        "@graph": [
          {
            "@type": "WebSite",
            "@id": WEBSITE,
            url: SITE_URL,
            name: SITE_NAME,
            alternateName: "Ctrl Alt Shamil",
            inLanguage: "en",
            publisher: { "@id": PERSON },
          },
          {
            "@type": "Person",
            "@id": PERSON,
            name: "Alexander Shamil Mondoka",
            alternateName: "Shamil",
            url: `${SITE_URL}/about`,
            jobTitle: "Software Engineer",
            address: ADDRESS,
            knowsAbout: SERVICES.map((service) => service.title),
            sameAs: PROFILES,
          },
          {
            "@type": "ProfessionalService",
            "@id": BUSINESS,
            name: SITE_NAME,
            url: SITE_URL,
            image: `${SITE_URL}/opengraph-image.jpg`,
            logo: `${SITE_URL}/icon.png`,
            email: CONTACT.email,
            telephone: CONTACT.phone,
            address: ADDRESS,
            areaServed: { "@type": "Country", name: "Zambia" },
            founder: { "@id": PERSON },
            sameAs: PROFILES,
            hasOfferCatalog: {
              "@type": "OfferCatalog",
              name: "Services",
              itemListElement: SERVICES.map((service) => ({
                "@type": "Offer",
                itemOffered: {
                  "@type": "Service",
                  name: service.title,
                  description: service.summary,
                },
              })),
            },
          },
        ],
      }}
    />
  );
}

/** On the About page. */
export function ProfileJsonLd() {
  return (
    <JsonLd
      data={{
        "@type": "ProfilePage",
        url: `${SITE_URL}/about`,
        isPartOf: { "@id": WEBSITE },
        mainEntity: { "@id": PERSON },
      }}
    />
  );
}

/** On the Projects page: every project, in order. */
export function ProjectListJsonLd({ projects }: { projects: Project[] }) {
  return (
    <JsonLd
      data={{
        "@type": "CollectionPage",
        url: `${SITE_URL}/projects`,
        name: "Projects",
        isPartOf: { "@id": WEBSITE },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: projects.map((project, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: project.name,
            url: `${SITE_URL}${projectHref(project)}`,
          })),
        },
      }}
    />
  );
}

/** On a project's own page. */
export function ProjectJsonLd({ project }: { project: Project }) {
  return (
    <JsonLd
      data={{
        "@type": "CreativeWork",
        name: `${project.name}: ${project.subtitle}`,
        description: project.summary,
        url: `${SITE_URL}${projectHref(project)}`,
        keywords: project.tags.join(", "),
        ...(project.share && { image: `${SITE_URL}${project.share.src}` }),
        creator: { "@id": PERSON },
        isPartOf: { "@id": WEBSITE },
        ...(project.liveUrl && {
          about: {
            "@type": "Organization",
            name: project.name,
            url: project.liveUrl,
          },
        }),
      }}
    />
  );
}
