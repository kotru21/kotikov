import type { JSX } from "react";

import { personData } from "@/shared/config/content/person";

const personId = `${personData.url}/#person`;
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": personId,
      name: personData.nameRu,
      alternateName: [personData.nickname, personData.name],
      jobTitle: personData.jobTitle,
      worksFor: { "@type": "Organization", name: personData.employer },
      description: personData.description,
      url: personData.url,
      image: `${personData.url}/og_image.png`,
      sameAs: personData.sameAs,
      email: personData.email,
      knowsAbout: personData.skills,
    },
    {
      "@type": "WebSite",
      name: personData.nameRu,
      url: personData.url,
      author: { "@id": personId },
      inLanguage: "ru",
    },
  ],
};

export default function StructuredData(): JSX.Element {
  return (
    <script
      type="application/ld+json"
      // oxlint-disable-next-line react/no-danger -- JSON must be serialized inside the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
    />
  );
}
