import type { Metadata } from 'next';
import Image from 'next/image';
import Contact from '@/components/Contact';

export const metadata: Metadata = {
  title: 'About us',
  description: 'The story of SD Music Records, from a humble studio in 2020 to a Sri Lankan record label.',
};

const story = [
  ['2020', 'SD Music Records begins as a humble studio with a vision to bring fresh, innovative sounds to the music industry.'],
  ['2023', 'We Are Brothers sign with the label. Founder Wolfer’s music features in the Rider film, directed by Rajith Hiran.'],
  ['2024', 'Wolfer plays a first live show for 3,000 fans.'],
];

export default function AboutPage() {
  return (
    <>
      <section className="band red page-top about">
        <div className="wrap split">
          <div>
            <h1 className="display big">About us</h1>
            <p className="lead">
              SD Music Records is a leading record label committed to discovering talent, producing hits, and creating
              unforgettable moments in music. With a passion for creativity and a dedication to excellence, we’ve been
              shaping the music industry one track at a time.
            </p>
          </div>
          <Image
            className="about-ball"
            src="/brand/ball.webp"
            alt=""
            width={700}
            height={700}
            sizes="(max-width: 800px) 60vw, 480px"
            preload
          />
        </div>
      </section>
      <Image
        className="wide-photo"
        src="/artists/brothers.webp"
        alt="We Are Brothers, six musicians in front of yellow bamboo"
        width={1600}
        height={1200}
        sizes="100vw"
      />
      <section className="band ink">
        <div className="wrap">
          <h2 className="display">Our history</h2>
          <ol className="story">
            {story.map(([year, text]) => (
              <li key={year}>
                <b>{year}</b>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="lead">
            From our early days of experimenting with underground sounds, our journey has been a testament to our love
            for music and commitment to artistic growth.
          </p>
        </div>
      </section>
      <Contact />
    </>
  );
}
