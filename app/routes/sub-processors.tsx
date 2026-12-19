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
    <section id={entry.id}>
      <h2>{entry.name}</h2>
      <p>
        <strong>What it does:</strong> {entry.purpose}
      </p>
      <p>
        <strong>Personal data:</strong> {entry.data}
      </p>
      <p>
        <strong>Where:</strong> <LocationValue location={entry.location} />
      </p>
      {entry.notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
    </section>
  );
}

export default function SubProcessors() {
  return (
    <main>
      <header>
        <h1>Sub-processors</h1>
        <p>Last updated: {formatRegisterUpdated()}</p>
      </header>

      {SUBPROCESSORS.map((entry) => (
        <SubProcessorSection key={entry.id} entry={entry} />
      ))}
    </main>
  );
}
