import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ListenButton from '@/components/ListenButton';
import Sleeve, { Cover } from '@/components/Sleeve';
import SpotifyRecord from '@/components/SpotifyRecord';
import { kindOf, type Release } from '@/data/releases';
import { clock } from '@/data/tracks';
import { findById, getContent } from '@/lib/content';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = async () => (await getContent()).releases.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const release = findById((await getContent()).releases, (await params).id);
  if (!release) return {};
  return {
    title: `${release.title} by ${release.artist}`,
    description: release.description ?? `${release.title}, a ${release.type.toLowerCase()} by ${release.artist}.`,
    openGraph: release.cover ? { images: [release.cover] } : undefined,
  };
}

export default async function ReleasePage({ params }: Props) {
  const { artists, releases } = await getContent();
  const release = findById(releases, (await params).id);
  if (!release) notFound();

  const credits = artists.filter((a) => release.artistIds.includes(a.id));
  const { song } = release;
  // Songs by the same people first, then the newest
  const shared = (r: Release) => Number(r.artist === release.artist || r.artistIds.some((id) => release.artistIds.includes(id)));
  const others = releases
    .filter((r) => r.id !== release.id)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, 4);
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
            {song && (
              <p className="record-facts">
                <span>{kindOf(release)}</span>
                <span>{song.date.slice(0, 4)}</span>
                {!release.tracks && <span>{clock(song.seconds)}</span>}
              </p>
            )}
            {release.type === 'Album' && (
              <p className="record-facts">
                <span>Album</span>
                {release.date && <span>{release.date.slice(0, 4)}</span>}
                {release.tracks && <span>{release.tracks.length} songs</span>}
              </p>
            )}
            {release.description && <p>{release.description}</p>}
            <div className="actions">
              {song && <ListenButton track={song} />}
              <a
                className={song ? 'btn btn-line' : 'btn btn-light'}
                href={`https://open.spotify.com/${release.spotifyPlaylist ? `playlist/${release.spotifyPlaylist}` : `search/${q}`}`}
                target="_blank"
                rel="noreferrer"
              >
                {release.spotifyPlaylist ? 'Listen on Spotify' : 'Find on Spotify'}
              </a>
              <a
                className="btn btn-line"
                href={song ? `https://www.youtube.com/watch?v=${song.id}` : `https://www.youtube.com/results?search_query=${q}`}
                target="_blank"
                rel="noreferrer"
              >
                {song ? 'Watch on YouTube' : 'Find on YouTube'}
              </a>
            </div>
            {release.tracks && (
              <ol className="tracks">
                {release.tracks.map((t) => (
                  <li key={t.title}>
                    <span>
                      {t.releaseId ? <Link href={`/releases/${t.releaseId}`}>{t.title}</Link> : t.title}
                      {t.artist && <small>{t.artist}</small>}
                    </span>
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
      {release.spotifyPlaylist && release.cover && (
        <section className="band ink">
          <div className="wrap spots one">
            <SpotifyRecord kind="playlist" artist={{ name: release.title, image: release.cover, spotifyId: release.spotifyPlaylist }} />
          </div>
        </section>
      )}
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
