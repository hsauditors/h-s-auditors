import { NextResponse } from 'next/server';
import { getServices, getSubServices } from '@/lib/data';
import { slugifyTitle } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const services = await getServices();

    const menuServices = await Promise.all(
      services.map(async (srv: any) => {
        const dbSubs = await getSubServices(srv.id);
        const jsonSubs = Array.isArray(srv.sub_services) ? srv.sub_services : [];
        const rawSubs = dbSubs.length > 0 ? dbSubs : jsonSubs;

        const sub_services = rawSubs
          .filter((sub: any) => sub && sub.title && sub.is_active !== false)
          .map((sub: any, idx: number) => ({
            id: sub.id || `sub_${idx}`,
            title: sub.title,
            slug: sub.slug || slugifyTitle(sub.title) || sub.id || `sub-${idx}`,
          }));

        return {
          id: srv.id,
          title: srv.title,
          slug: srv.slug,
          icon: srv.icon || 'FileText',
          sub_services,
        };
      })
    );

    return NextResponse.json(menuServices);
  } catch (err: any) {
    console.error('Services menu API error:', err);
    return NextResponse.json([], { status: 200 });
  }
}
