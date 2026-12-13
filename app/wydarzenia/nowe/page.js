'use client';
// Strona dodawania wydarzenia: formularz -> POST /api/events -> przejście do szczegółów.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import EventForm from '@/components/EventForm';
import { apiFetch } from '@/lib/api-client';
import { showToast } from '@/lib/toast';

export default function NewEventPage() {
  const router = useRouter();

  async function handleCreate(values) {
    const created = await apiFetch('/api/events', {
      method: 'POST',
      body: JSON.stringify(values),
    });
    showToast('Zapisano nowe wydarzenie.');
    router.push(`/wydarzenia/${created.id}`);
  }

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link href="/wydarzenia">Wydarzenia</Link></li>
          <li className="breadcrumb-item active" aria-current="page">Nowe</li>
        </ol>
      </nav>
      <h1 className="h3 mb-3">Nowe wydarzenie</h1>
      <EventForm onSubmit={handleCreate} onCancel={() => router.push('/wydarzenia')} />
    </>
  );
}
