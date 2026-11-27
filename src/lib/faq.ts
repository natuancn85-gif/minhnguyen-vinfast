import { getCollection } from 'astro:content';
export async function faqSchema() {
  const faqs = (await getCollection('faqs')).sort((a, b) => a.data.order - b.data.order);
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.data.question, acceptedAnswer: { '@type': 'Answer', text: (f.body ?? '').trim() } })),
  };
}
