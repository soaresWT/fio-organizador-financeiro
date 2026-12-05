import DashboardClient from './dashboard-client';

export const dynamic = 'force-dynamic';

export default function Page() {
  const initialMonth = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    timeZone: 'UTC',
  }).format(new Date());

  return <DashboardClient initialMonth={initialMonth} />;
}
