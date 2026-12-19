import { SiteHeader } from '~/components/SiteHeader';
import { Footer } from '~/content/Footer';
import {
  type Stated,
  type SubProcessor,
  SUBPROCESSORS,
  formatRegisterUpdated,
} from '~/lib/subprocessors';

export function meta() {
  return [
    { title: 'Sub-processors — PublicPress' },
    {
      name: 'description',
      content: 'The sub-processors branchLeft uses to process personal data.',
    },
    // Unlisted until the owner links the page: kept out of search results.
    { name: 'robots', content: 'noindex' },
  ];
}

function LocationValue({ location }: { location: Stated }) {
  return location.state === 'stated' ? <>{location.text}</> : <>Being confirmed</>;
}

function SubProcessorSection({ entry }: { entry: SubProcessor }) {
  return (
    <section className="sp-entry" id={entry.id}>
      <h2>{entry.name}</h2>
      <dl>
        <div>
          <dt>What it does:</dt>
          <dd>{entry.purpose}</dd>
        </div>
        <div>
          <dt>Personal data:</dt>
          <dd>{entry.data}</dd>
        </div>
        <div>
          <dt>Where:</dt>
          <dd>
            <LocationValue location={entry.location} />
          </dd>
        </div>
      </dl>
      {entry.notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
    </section>
  );
}

export default function SubProcessors() {
  return (
    <>
      <SiteHeader registerHref="/#register" />
      <main className="wrap sp-page">
        <header className="sp-head">
          <h1>Sub-processors</h1>
          <p>Last updated: {formatRegisterUpdated()}</p>
        </header>

        {SUBPROCESSORS.map((entry) => (
          <SubProcessorSection key={entry.id} entry={entry} />
        ))}
      </main>
      <Footer />
    </>
  );
}
