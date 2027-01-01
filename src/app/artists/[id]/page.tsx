import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Sleeve from '@/components/Sleeve';
import { artists, findArtist } from '@/data/artists';
import { releases } from '@/data/releases';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => artists.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const artist = findArtist((await params).id);
  if (!artist) return {};
  return {
    title: artist.name,
    description: artist.bio?.[0] ?? `${artist.name} (${artist.genres.join(', ')}) on SD Music Records.`,
    openGraph: { images: [artist.image] },
  };
}

export default async function ArtistPage({ params }: Props) {
  const artist = findArtist((await params).id);
  if (!artist) notFound();

  const music = releases.filter((r) => r.artistIds.includes(artist.id));
  const group = artist.memberOf ? findArtist(artist.memberOf) : undefined;
  const members = artists.filter((a) => a.memberOf === artist.id);
  const next = artists[(artists.indexOf(artist) + 1) % artists.length];
  const hasStory = Boolean(artist.bio || artist.youtubeEmbed || artist.spotifyEmbed || artist.links);

  return (
    <>
      <section className={`profile ${artist.id === 'Wolfer' ? 'profile-cutout' : ''}`}>
        <div className="wrap profile-in">
          <div className="profile-copy">
            <h1>{artist.name}</h1>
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

      {hasStory && (
        <section className="band ink">
          <div className="wrap split">
            <div className="prose">{artist.bio?.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}</div>
            <div className="embeds">
              {artist.youtubeEmbed && (
                <iframe
                  className="video"
                  src={artist.youtubeEmbed}
                  title={`${artist.name} on YouTube`}
                  loading="lazy"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                />
              )}
              {artist.spotifyEmbed && (
                <iframe
                  className="spotify"
                  src={artist.spotifyEmbed}
                  title={`${artist.name} on Spotify`}
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                />
              )}
            </div>
          </div>
        </section>
      )}

      {artist.cover && (
        <Image className="wide-photo" src={artist.cover} alt="" width={1600} height={900} sizes="100vw" />
      )}

      {music.length > 0 && (
        <section className="band silver">
          <div className="wrap">
            <h2 className="display">Releases</h2>
            <div className="sleeves">
              {music.map((r) => (
                <Sleeve key={r.id} release={r} />
              ))}
            </div>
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
