import { serializeStructuredData, type StructuredData } from "@rattle/catalogue/structured-data";

export function JsonLd({ data }: { data: StructuredData }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(data) }} />;
}
