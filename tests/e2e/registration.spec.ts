import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('pendaftar dapat melihat perubahan status dari admin', async ({ page, browser, request, baseURL }) => {
  const credentials = { email: 'admin@example.test', password: 'Password-E2E-2026' };
  const bootstrap = await request.get('/api/auth/preview-bootstrap');
  const mode = await bootstrap.json();
  test.skip(!mode.previewMode, 'Tes ini menggunakan penyimpanan pratinjau.');
  const admin = await browser.newContext({ baseURL });
  try {
    if (mode.needsBootstrap) {
      const setup = await admin.request.post('/api/auth/preview-bootstrap', {
        data: { adminNama: 'Admin Pengujian', adminEmail: credentials.email, adminPassword: credentials.password },
      });
      expect(setup.ok()).toBeTruthy();
    }
    const login = await admin.request.post('/api/auth/login', { data: credentials });
    expect(login.ok()).toBeTruthy();

    const name = 'Peserta ' + randomUUID().slice(0, 8);
    const dob = '2005-03-15';
    await page.goto('/daftar');
    await page.getByTestId('form-reg-nama').fill(name);
    await page.getByTestId('form-reg-tanggal-lahir').fill(dob);
    await page.getByTestId('form-reg-program').selectOption({ index: 1 });
    await page.getByTestId('form-reg-nama-wali').fill('Wali Pengujian');
    await page.getByTestId('form-reg-whatsapp').fill('081234567890');
    await page.getByTestId('form-reg-alamat').fill('Jalan Pengujian Nomor 12');
    await page.getByTestId('form-reg-persetujuan').check();
    await page.getByTestId('form-reg-submit').click();
    const reference = (await page.getByTestId('reg-confirm-ref').innerText()).trim();
    await page.getByTestId('konfirmasi-cek-status').click();

    async function checkStatus(status: string) {
      await page.getByTestId('cek-nomor-referensi').fill(reference);
      await page.getByTestId('cek-tanggal-lahir').fill(dob);
      await page.getByTestId('cek-submit').click();
      await expect(page.getByTestId('cek-result-status')).toHaveText(status);
    }
    await checkStatus('Baru Diterima');
    const dashboard = await admin.newPage();
    await dashboard.goto('/admin/pendaftar');
    await dashboard.getByTestId('reg-detail-btn-' + reference).click();
    await dashboard.getByTestId('reg-status-select').selectOption('Terverifikasi');
    const saved = dashboard.waitForResponse(response =>
      response.url().includes('/api/admin/registrations/') && response.request().method() === 'PATCH'
    );
    await dashboard.getByTestId('reg-status-save').click();
    expect((await saved).ok()).toBeTruthy();
    await checkStatus('Terverifikasi');
  } finally {
    await admin.close();
  }
});
