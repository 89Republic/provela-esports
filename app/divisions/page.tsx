import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { PageHeader, Container } from '@/components/layout';
import { DivisionsGrid } from '@/components/divisions-grid';
import { getSiteContent } from '@/lib/site-content';

export const metadata = {
  title: 'Teams | Provela Esports',
  description: 'Meet the Provela Esports teams competing in EA SPORTS FC, Call of Duty Mobile, eFootball and more.',
};

export default async function DivisionsPage() {
  const content = await getSiteContent();

  return (
    <>
      <Navbar />
      <PageHeader
        title="Teams"
        subtitle="Our competitive teams, their squads and their honours"
      />
      <main className="py-12 sm:py-16 md:py-20">
        <Container>
          <DivisionsGrid divisions={content.divisions} />
        </Container>
      </main>
      <Footer />
    </>
  );
}
