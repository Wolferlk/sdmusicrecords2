import type { Metadata } from 'next';
import Radio from '@/components/Radio';
import SpotifyRecord from '@/components/SpotifyRecord';
import TrackList from '@/components/TrackList';
import { getContent } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Listen',
  description: 'Live radio, songs and DJ sets from SD Music Records.',
};

export default async function ListenPage() {
  const { artists, sets, tracks } = await getContent();
  return (
    <>
      <section className="band red page-top">
        <div className="wrap">
          <h1 className="display big">Listen live</h1>
          <Radio />
        </div>
      </section>
      <section className="band ink">
        <div className="wrap">
          <h2 className="display">Live sets</h2>
          <TrackList tracks={sets} />
          <h2 className="display songs-head">Songs</h2>
          <TrackList tracks={tracks} />
        </div>
      </section>
      <section className="band deep">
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
    </>
  );
}
