import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReleaseGrid from '@/components/ReleaseGrid';
import SpotifyRecord from '@/components/SpotifyRecord';
import TrackList from '@/components/TrackList';
import { findArtist } from '@/data/artists';
import { getContent } from '@/lib/content';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = async () => (await getContent()).artists.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const artist = findArtist((await getContent()).artists, (await params).id);
  if (!artist) return {};
  return {
    title: artist.name,
    description: artist.bio?.[0] ?? `${artist.name} (${artist.genres.join(', ')}) on SD Music Records.`,
    openGraph: { images: [artist.image] },
  };
}

export default async function ArtistPage({ params }: Props) {
  const { artists, releases, sets } = await getContent();
  const artist = findArtist(artists, (await params).id);
  if (!artist) notFound();

  const group = artist.memberOf ? findArtist(artists, artist.memberOf) : undefined;
  const members = artists.filter((a) => a.memberOf === artist.id);
  const next = artists[(artists.indexOf(artist) + 1) % artists.length];
  const hasMusic = releases.some((r) => r.artistIds.includes(artist.id));
  const live = sets.filter((t) => t.artistIds.includes(artist.id));

  return (
    <>
      <section className={`profile ${artist.id === 'Wolfer' ? 'profile-cutout' : ''}`}>
        <div className="wrap profile-in">
          <div className="profile-copy">
            <h1 className={artist.name.split(' ').some((word) => word.length > 10) ? 'long' : undefined}>{artist.name}</h1>
            <p className="profile-genres">{artist.genres.join(', ')}</p>
            {group && (
              <p>
                Member of <Link href={`/artists/${group.id}`}>{group.name}</Link>
              </p>
            )}
            {artist.links && (
              <ul className="links">
                {artist.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Image
            className="profile-photo"
            src={artist.image}
            alt={artist.name}
            width={1000}
            height={1250}
            sizes="(max-width: 800px) 100vw, 45vw"
            preload
          />
        </div>
      </section>

      {(artist.bio || live.length > 0) && (
        <section className="band ink">
          <div className={`wrap ${artist.bio && live.length ? 'split' : ''}`}>
            {artist.bio && (
              <div className="prose">
                {artist.bio.map((p) => (
                  <p key={p.slice(0, 40)}>{p}</p>
                ))}
              </div>
            )}
            {live.length > 0 && (
              <div>
                <h2 className="display">Live sets</h2>
                <TrackList tracks={live} />
              </div>
            )}
          </div>
        </section>
      )}

      {artist.spotifyId && (
        <section className="band deep">
          <div className="wrap spots one">
            <SpotifyRecord artist={artist} />
          </div>
        </section>
      )}

      {artist.cover && (
        <Image className="wide-photo" src={artist.cover} alt="" width={1600} height={900} sizes="100vw" />
      )}

      {hasMusic && (
        <section className="band silver">
          <div className="wrap">
            <h2 className="display">Releases</h2>
            <ReleaseGrid key={artist.id} releases={releases} artistId={artist.id} limit={8} />
          </div>
        </section>
      )}

      {members.length > 0 && (
        <section className="band ink">
          <div className="wrap">
            <h2 className="display">Members on the label</h2>
            <div className="artist-grid four">
              {members.map((a) => (
                <Link key={a.id} href={`/artists/${a.id}`} className="artist-card">
                  <Image src={a.image} alt="" width={800} height={1000} sizes="(max-width: 700px) 50vw, 25vw" />
                  <div>
                    <h3>{a.name}</h3>
                    <p>{a.genres.join(', ')}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Link href={`/artists/${next.id}`} className="next-up">
        <span>Next artist</span>
        <b>{next.name}</b>
      </Link>
    </>
  );
}
