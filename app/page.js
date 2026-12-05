import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import DashboardClient from './dashboard-client';
import { AuthGuard } from './auth-components';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const ownerExists = (await prisma.user.count()) > 0;
  if (!ownerExists) redirect('/setup');
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) redirect('/login');
  const initialMonth = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    timeZone: 'UTC',
  }).format(new Date());

  return <AuthGuard><DashboardClient initialMonth={initialMonth} /></AuthGuard>;
}
