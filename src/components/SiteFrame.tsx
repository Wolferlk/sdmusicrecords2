import { getContent } from '@/lib/content';
import Dock from './Dock';
import Footer from './Footer';
import Nav from './Nav';

/** The menu, footer and music player around every public page. The admin panel doesn't have them. */
export default async function SiteFrame({ children }: { children: React.ReactNode }) {
  const { tracks } = await getContent();
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
      <Dock songs={tracks} />
    </>
  );
}
