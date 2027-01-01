import Image from 'next/image';
import Link from 'next/link';
import { releases, type Release } from '@/data/releases';
import type { Track } from '@/data/tracks';
import ListenButton from './ListenButton';

const tones = ['tone-red', 'tone-silver', 'tone-ink', 'tone-deep'];

export function Cover({ release, sizes }: { release: Release; sizes: string }) {
  if (release.cover) {
    return (
      <Image className="cover" src={release.cover} alt={`${release.title} cover art`} width={1000} height={1000} sizes={sizes} />
    );
  }
  const tone = tones[releases.indexOf(release) % tones.length];
  return (
    <div className={`cover cover-type ${tone}`} role="img" aria-label={`${release.title} cover`}>
      <span aria-hidden="true">{release.title}</span>
      <small aria-hidden="true">{release.artist}</small>
    </div>
  );
}

/** The whole card opens the release. The round button plays the song, then the rest of the list. */
export default function Sleeve({ release, list }: { release: Release; list?: Track[] }) {
  return (
    <article className="sleeve">
      <div className="sleeve-art">
        <div className="sleeve-disc" />
        <Cover release={release} sizes="(max-width: 1000px) 50vw, 300px" />
        {release.song && <ListenButton dot track={release.song} list={list} />}
      </div>
      <h3>
        <Link href={`/releases/${release.id}`}>{release.title}</Link>
      </h3>
      <p>{release.artist}</p>
    </article>
  );
}
