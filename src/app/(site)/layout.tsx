import SiteFrame from '@/components/SiteFrame';

/** Edits in the admin panel show at once. This only makes sure a page can never stay out of date for long. */
export const revalidate = 300;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteFrame>{children}</SiteFrame>;
}
