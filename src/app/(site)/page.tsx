import Image from 'next/image';
import Link from 'next/link';
import Contact from '@/components/Contact';
import ListenButton from '@/components/ListenButton';
import Mixer from '@/components/Mixer';
import NewTools, { NewToolsStrip } from '@/components/NewTools';
import PriceAsk from '@/components/PriceAsk';
import Radio from '@/components/Radio';
import Sleeve from '@/components/Sleeve';
import SpotifyRecord from '@/components/SpotifyRecord';
import TrackList from '@/components/TrackList';
import Turntable from '@/components/Turntable';
import { findById, getContent } from '@/lib/content';

export default async function Home() {
  const { artists, liveCovers, plans, releases, site } = await getContent();
  const album = findById(releases, 'Shades_of_Romance');

  return (
    <>
      <section className="hero">
        <Turntable />
        <div className="wrap hero-copy">
          <h1>{site.tagline}</h1>
          <p>{site.description}</p>
          <div className="actions">
            <ListenButton />
            <Link href="/artists" className="btn btn-line">
              Discover our artists
            </Link>
          </div>
        </div>
        <NewToolsStrip />
      </section>

      <NewTools />

      <section className="band ink artists-band">
        <div className="wrap band-head">
          <h2 className="display">Our artists</h2>
          <Link href="/artists">See all {artists.length}</Link>
        </div>
        <div className="strips">
          {artists.map((a) => (
            <Link key={a.id} href={`/artists/${a.id}`}>
              <Image src={a.image} alt="" width={800} height={1000} sizes="480px" />
              <span>
                <b>{a.name}</b>
                <small>{a.genres.join(', ')}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="band red">
        <div className="wrap">
          <div className="band-head">
            <h2 className="display">Listen live</h2>
            <Link href="/listen">All songs and sets</Link>
          </div>
          <Radio />
        </div>
      </section>

      <section className="band ink">
        <div className="wrap">
          <h2 className="display">On Spotify</h2>
          <div className="spots">
            {artists
              .filter((a) => a.spotifyId)
              .map((a) => (
                <SpotifyRecord key={a.id} artist={a} />
              ))}
          </div>
        </div>
      </section>

      {liveCovers.length > 0 && (
        <section className="band deep">
          <div className="wrap">
            <div className="band-head">
              <h2 className="display">Live cover series</h2>
              <Link href="/artists/WeAreBrothers">More from We Are Brothers</Link>
            </div>
            <TrackList tracks={liveCovers} large />
          </div>
        </section>
      )}

      <section className="band silver">
        <div className="wrap">
          <div className="band-head">
            <h2 className="display">Latest releases</h2>
            <Link href="/releases">See all {releases.length}</Link>
          </div>
          <div className="sleeves rise">
            {releases.slice(0, 8).map((r) => (
              <Sleeve key={r.id} release={r} />
            ))}
          </div>
        </div>
      </section>

      {album?.cover && (
        <section className="band red">
          <div className="wrap">
            <div className="band-head">
              <h2 className="display">The Wolfer album</h2>
              <Link href={`/releases/${album.id}`}>See all {album.tracks?.length} songs</Link>
            </div>
            <div className="spots one album">
              <SpotifyRecord kind="playlist" artist={{ name: album.title, image: album.cover, spotifyId: album.spotifyPlaylist }} />
            </div>
          </div>
        </section>
      )}

      <section className="studio-band">
        <div className="studio-art">
          <Mixer seed={3} playable />
        </div>
        <div className="studio-copy">
          <h2 className="display">Record with us</h2>
          <p className="lead">Professional recording solutions for every budget.</p>
          <PriceAsk items={plans.map(({ id, name, per }) => ({ id, name, per }))} numbers={site.whatsapp} />
          <div className="actions">
            <Link href="/studio-pricing" className="btn btn-red">
              Build your session
            </Link>
            <Link href="/allstudios" className="btn btn-line">
              See the studios
            </Link>
          </div>
        </div>
      </section>

      <section className="doors">
        <Link href="/submit-demo" className="door door-red">
          <h2>Submit your demo</h2>
          <p>Let us hear your music and start your journey with SD Music Records.</p>
        </Link>
        <Link href="/join-label" className="door door-deep">
          <h2>Join our label</h2>
          <p>Take your music career to the next level.</p>
        </Link>
      </section>

      <Contact />
    </>
  );
}
