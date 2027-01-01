import Image from 'next/image';
import Link from 'next/link';
import { releases, type Release } from '@/data/releases';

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

export default function Sleeve({ release }: { release: Release }) {
  return (
    <Link href={`/releases/${release.id}`} className="sleeve">
      <div className="sleeve-art">
        <div className="sleeve-disc" />
        <Cover release={release} sizes="(max-width: 700px) 50vw, 300px" />
      </div>
      <h3>{release.title}</h3>
      <p>{release.artist}</p>
    </Link>
  );
}
