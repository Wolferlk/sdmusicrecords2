import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Sleeve, { Cover } from '@/components/Sleeve';
import { artists } from '@/data/artists';
import { findRelease, releases } from '@/data/releases';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => releases.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const release = findRelease((await params).id);
  if (!release) return {};
  return {
    title: `${release.title} by ${release.artist}`,
    description: release.description ?? `${release.title}, a ${release.type.toLowerCase()} by ${release.artist}.`,
    openGraph: release.cover ? { images: [release.cover] } : undefined,
  };
}

export default async function ReleasePage({ params }: Props) {
  const release = findRelease((await params).id);
  if (!release) notFound();

  const credits = artists.filter((a) => release.artistIds.includes(a.id));
  const others = releases.filter((r) => r.id !== release.id).slice(0, 4);
  const q = encodeURIComponent(`${release.title} ${release.artist}`);

  return (
    <>
      <section className="record">
        <div className="wrap record-in">
          <div className="record-art">
            <div className="record-disc" />
            <Cover release={release} sizes="(max-width: 800px) 80vw, 480px" />
          </div>
          <div>
            <h1>{release.title}</h1>
            <p className="record-artist">{release.artist}</p>
            {release.description && <p>{release.description}</p>}
            <div className="actions">
              <a className="btn btn-light" href={`https://open.spotify.com/search/${q}`} target="_blank" rel="noreferrer">
                Find on Spotify
              </a>
              <a
                className="btn btn-line"
                href={`https://www.youtube.com/results?search_query=${q}`}
                target="_blank"
                rel="noreferrer"
              >
                Find on YouTube
              </a>
            </div>
            {release.tracks && (
              <ol className="tracks">
                {release.tracks.map((t) => (
                  <li key={t.title}>
                    <span>{t.title}</span>
                    <time>{t.duration}</time>
                  </li>
                ))}
              </ol>
            )}
            {credits.length > 0 && (
              <p className="credits">
                More from{' '}
                {credits.map((a, i) => (
                  <span key={a.id}>
                    {i > 0 && ' and '}
                    <Link href={`/artists/${a.id}`}>{a.name}</Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </section>
      <section className="band silver">
        <div className="wrap">
          <div className="band-head">
            <h2 className="display">More releases</h2>
            <Link href="/releases">Browse releases</Link>
          </div>
          <div className="sleeves">
            {others.map((r) => (
              <Sleeve key={r.id} release={r} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
