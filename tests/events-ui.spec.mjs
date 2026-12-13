// Testy end-to-end interfejsu: Playwright steruje prawdziwą przeglądarką
// i klika w aplikację tak jak użytkownik.
import { expect, test } from '@playwright/test';
import { createEventViaApi, uniqueTitle } from './helpers.mjs';

test.describe('Interfejs – wydarzenia', () => {
  test('strona główna prowadzi do listy wydarzeń', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Zapisy na wydarzenia');

    await page.getByRole('link', { name: 'Zobacz wydarzenia' }).click();
    await expect(page).toHaveURL(/\/wydarzenia$/);
    await expect(page.getByRole('heading', { name: 'Wydarzenia', level: 1 })).toBeVisible();
  });

  test('dodanie nowego wydarzenia przez formularz', async ({ page }) => {
    const title = uniqueTitle('Warsztaty Playwright');

    await page.goto('/wydarzenia/nowe');
    await page.getByLabel('Tytuł').fill(title);
    await page.getByLabel('Opis').fill('Wydarzenie dodane w teście E2E.');
    await page.getByLabel('Miejsce').fill('Sala 204');
    await page.getByLabel('Data i godzina').fill('2027-05-20T14:00');
    await page.getByLabel('Liczba miejsc').fill('15');
    await page.getByRole('button', { name: 'Zapisz', exact: true }).click();

    // Po zapisie trafiamy na stronę szczegółów nowego wydarzenia.
    await expect(page).toHaveURL(/\/wydarzenia\/\d+$/);
    await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
    await expect(page.getByText('Zapisano nowe wydarzenie.')).toBeVisible();
  });

  test('formularz nie wysyła niepoprawnych danych i pokazuje błędy (scenariusz negatywny)', async ({ page }) => {
    let postSent = false;
    page.on('request', (req) => {
      if (req.method() === 'POST' && req.url().includes('/api/events')) postSent = true;
    });

    await page.goto('/wydarzenia/nowe');
    await page.getByLabel('Tytuł').fill('ab');
    await page.getByLabel('Liczba miejsc').fill('0');
    await page.getByRole('button', { name: 'Zapisz', exact: true }).click();

    await expect(page.getByText('Tytuł musi mieć od 3 do 100 znaków.')).toBeVisible();
    await expect(page.getByText('Miejsce musi mieć od 2 do 100 znaków.')).toBeVisible();
    await expect(page.getByText('Podaj poprawną datę i godzinę.')).toBeVisible();
    await expect(page.getByText('Liczba miejsc musi być liczbą całkowitą od 1 do 1000.')).toBeVisible();
    await expect(page).toHaveURL(/\/wydarzenia\/nowe$/);
    expect(postSent).toBe(false);
  });

  test('edycja istniejącego wydarzenia', async ({ page, request }) => {
    const event = await createEventViaApi(request);
    const newTitle = uniqueTitle('Zmieniony tytuł');

    await page.goto(`/wydarzenia/${event.id}/edytuj`);
    await expect(page.getByLabel('Tytuł')).toHaveValue(event.title);
    await page.getByLabel('Tytuł').fill(newTitle);
    await page.getByLabel('Liczba miejsc').fill('25');
    await page.getByRole('button', { name: 'Zapisz zmiany' }).click();

    await expect(page).toHaveURL(new RegExp(`/wydarzenia/${event.id}$`));
    await expect(page.getByRole('heading', { name: newTitle, level: 1 })).toBeVisible();
    await expect(page.getByText('(0/25)')).toBeVisible();
  });

  test('usunięcie wydarzenia po potwierdzeniu', async ({ page, request }) => {
    const event = await createEventViaApi(request);

    await page.goto(`/wydarzenia/${event.id}`);
    await page.getByRole('button', { name: 'Usuń wydarzenie' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Tak, usuń' }).click();

    await expect(page).toHaveURL(/\/wydarzenia$/);
    const check = await request.get(`/api/events/${event.id}`);
    expect(check.status()).toBe(404);
  });

  test('zapis uczestnika i blokada po wyczerpaniu miejsc', async ({ page, request }) => {
    const event = await createEventViaApi(request, { capacity: 1 });

    await page.goto(`/wydarzenia/${event.id}`);
    await page.getByLabel('Imię i nazwisko').fill('Anna Nowak');
    await page.getByLabel('E-mail').fill('anna.nowak@example.com');
    await page.getByRole('button', { name: 'Zapisz się' }).click();

    await expect(page.getByRole('list', { name: 'Lista uczestników' })).toContainText('Anna Nowak');
    await expect(page.getByText('Brak wolnych miejsc na to wydarzenie.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Zapisz się' })).toHaveCount(0);
  });

  test('wyszukiwarka filtruje listę wydarzeń', async ({ page, request }) => {
    const event = await createEventViaApi(request, { title: uniqueTitle('Unikalny Szukany Kurs') });

    await page.goto('/wydarzenia');
    await page.getByLabel('Szukaj').fill('Unikalny Szukany');
    await expect(page.getByRole('heading', { name: event.title })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Warsztaty z Next.js' })).toHaveCount(0);
  });
});
