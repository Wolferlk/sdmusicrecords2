import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Mixer from '@/components/Mixer';
import { findById, getContent } from '@/lib/content';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = async () => (await getContent()).studios.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const studio = findById((await getContent()).studios, (await params).id);
  if (!studio) return {};
  return { title: studio.name, description: `${studio.name}: ${studio.services.join(', ')}.` };
}

export default async function StudioPage({ params }: Props) {
  const { studios } = await getContent();
  const studio = findById(studios, (await params).id);
  if (!studio) notFound();

  return (
    <>
      <section className="studio-hero">
        <Mixer seed={studios.indexOf(studio) + 2} playable />
        <div className="wrap">
          <h1 className="display big">{studio.name}</h1>
          <p className="lead">{studio.services.join(', ')}</p>
        </div>
      </section>
      <section className="band silver">
        <div className="wrap split">
          <div>
            <h2 className="display">In the room</h2>
            <ul className="gear">
              {studio.equipment.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="display">Contact</h2>
            <dl className="facts">
              {studio.location && (
                <div>
                  <dt>Visit</dt>
                  <dd>
                    {studio.location.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                  </dd>
                </div>
              )}
              <div>
                <dt>Call</dt>
                <dd>
                  <a href={`tel:${studio.phone.replace(/\s/g, '').replace(/^0/, '+94')}`}>{studio.phone}</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${studio.email}`}>{studio.email}</a>
                </dd>
              </div>
              {studio.links && (
                <div>
                  <dt>Online</dt>
                  <dd>
                    {studio.links.map((l) => (
                      <a key={l.label} href={l.href} target="_blank" rel="noreferrer">
                        {l.label}
                      </a>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
            <Link href="/studio-pricing" className="btn btn-red">
              See pricing
            </Link>
          </div>
        </div>
        {studio.photos.length > 0 && (
          <div className="wrap photos">
            {studio.photos.map((p) => (
              <Image key={p} src={p} alt={`Inside ${studio.name}`} width={960} height={720} sizes="(max-width: 700px) 100vw, 50vw" />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
