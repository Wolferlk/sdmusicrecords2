import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Mixer from '@/components/Mixer';
import { getContent } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Studios',
  description: 'Recording, podcasting and dubbing studios of SD Music Records.',
};

export default async function StudiosPage() {
  const { studios } = await getContent();
  return (
    <section className="band ink page-top">
      <div className="wrap">
        <h1 className="display big">Our studios</h1>
        <div className="studios">
          {studios.map((s, i) => (
            <Link key={s.id} href={`/allstudios/${s.id}`} className="studio">
              <div className="studio-pic">
                {s.photos[0] ? (
                  <Image src={s.photos[0]} alt="" width={960} height={560} sizes="(max-width: 800px) 100vw, 60vw" />
                ) : (
                  <Mixer seed={i + 2} />
                )}
              </div>
              <div>
                <h2>{s.name}</h2>
                <p>{s.services.join(', ')}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
