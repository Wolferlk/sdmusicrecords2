import Image from 'next/image';
import Link from 'next/link';
import Contact from '@/components/Contact';
import Mixer from '@/components/Mixer';
import Sleeve from '@/components/Sleeve';
import Turntable from '@/components/Turntable';
import { artists } from '@/data/artists';
import { lkr, plans } from '@/data/pricing';
import { releases } from '@/data/releases';
import { site } from '@/data/site';

export default function Home() {
  return (
    <>
      <section className="hero">
        <Turntable />
        <div className="wrap hero-copy">
          <h1>{site.tagline}</h1>
          <p>{site.description}</p>
          <div className="actions">
            <Link href="/artists" className="btn btn-light">
              Discover our artists
            </Link>
            <Link href="/submit-demo" className="btn btn-line">
              Submit your demo
            </Link>
          </div>
        </div>
      </section>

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

      <section className="band silver">
        <div className="wrap">
          <div className="band-head">
            <h2 className="display">Latest releases</h2>
            <Link href="/releases">Browse releases</Link>
          </div>
          <div className="sleeves rise">
            {releases.map((r) => (
              <Sleeve key={r.id} release={r} />
            ))}
          </div>
        </div>
      </section>

      <section className="studio-band">
        <div className="studio-art">
          <Mixer seed={3} />
        </div>
        <div className="studio-copy">
          <h2 className="display">Record with us</h2>
          <p className="lead">Professional recording solutions for every budget.</p>
          <ul className="price-list">
            {plans.map((p) => (
              <li key={p.id}>
                <span>{p.name}</span>
                <b>
                  {lkr(p.price)}
                  {p.per && <small> per {p.per}</small>}
                </b>
              </li>
            ))}
          </ul>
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
