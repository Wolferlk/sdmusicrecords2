import ItemForm from '@/components/admin/ItemForm';
import { requireAdmin } from '@/lib/admin/session';
import { readStored } from '@/lib/content';
import { saveSite } from '../../actions';

export default async function SitePage() {
  await requireAdmin();
  const { site } = await readStored();
  return (
    <>
      <h1>Site details</h1>
      <ItemForm part="site" item={site} options={{ artists: [], releases: [] }} save={saveSite} button="Save changes" />
    </>
  );
}
