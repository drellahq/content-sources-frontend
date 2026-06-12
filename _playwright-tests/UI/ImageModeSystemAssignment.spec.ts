import { test, expect } from 'test-utils';
import { closeGenericPopupsIfExist, getRowByNameOrUrl } from './helpers/helpers';
import { MODAL_VISIBILITY_TIMEOUT_MS } from '../testConstants';

test.describe('Image mode systems in assign template modal', () => {
  test('Image mode systems are disabled and show a warning icon', async ({ page }) => {
    const templateName = 'mock-template-for-image-mode';
    const normalSystem = 'normal-system.example.com';
    const imageModeSystem = 'image-mode-system.example.com';
    const templateUUID = '11111111-1111-1111-1111-111111111111';

    await test.step('Mock APIs to provide a template and systems (one normal, one image mode)', async () => {
      await page.route('**/api/content-sources/*/templates/**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          json: {
            data: [
              {
                uuid: templateUUID,
                name: templateName,
                description: 'Mock template',
                arch: 'x86_64',
                version: '9',
                date: '',
                org_id: '1',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
                use_latest: true,
                rhsm_environment_created: true,
                last_update_task: { status: 'completed' },
              },
            ],
            links: { first: '', last: '' },
            meta: { count: 1, limit: 20, offset: 0 },
          },
        });
      });

      await page.route('**/api/patch/v3/systems**', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          json: {
            data: [
              {
                id: 'aaaa-1111',
                type: 'system',
                attributes: {
                  display_name: normalSystem,
                  os: 'RHEL 9.3',
                  arch: 'x86_64',
                  rhsm: '',
                  tags: [],
                  satellite_managed: false,
                  image_mode: false,
                  template_name: '',
                  template_uuid: '',
                  groups: [],
                  last_evaluation: null,
                  rhsa_count: 0,
                  rhba_count: 0,
                  rhea_count: 0,
                  other_count: 0,
                  packages_installed: 0,
                  baseline_name: '',
                  last_upload: '2024-01-01T00:00:00Z',
                  stale_timestamp: '2025-01-01T00:00:00Z',
                  stale_warning_timestamp: '2025-01-08T00:00:00Z',
                  culled_timestamp: '2025-01-15T00:00:00Z',
                  created: '2024-01-01T00:00:00Z',
                  stale: false,
                  built_pkgcache: false,
                  packages_installable: 0,
                  packages_applicable: 0,
                  installable_rhsa_count: 0,
                  installable_rhba_count: 0,
                  installable_rhea_count: 0,
                  installable_other_count: 0,
                  applicable_rhsa_count: 0,
                  applicable_rhba_count: 0,
                  applicable_rhea_count: 0,
                  applicable_other_count: 0,
                  baseline_id: 0,
                },
              },
              {
                id: 'bbbb-2222',
                type: 'system',
                attributes: {
                  display_name: imageModeSystem,
                  os: 'RHEL 9.3',
                  arch: 'x86_64',
                  rhsm: '',
                  tags: [],
                  satellite_managed: false,
                  image_mode: true,
                  template_name: '',
                  template_uuid: '',
                  groups: [],
                  last_evaluation: null,
                  rhsa_count: 0,
                  rhba_count: 0,
                  rhea_count: 0,
                  other_count: 0,
                  packages_installed: 0,
                  baseline_name: '',
                  last_upload: '2024-01-01T00:00:00Z',
                  stale_timestamp: '2025-01-01T00:00:00Z',
                  stale_warning_timestamp: '2025-01-08T00:00:00Z',
                  culled_timestamp: '2025-01-15T00:00:00Z',
                  created: '2024-01-01T00:00:00Z',
                  stale: false,
                  built_pkgcache: false,
                  packages_installable: 0,
                  packages_applicable: 0,
                  installable_rhsa_count: 0,
                  installable_rhba_count: 0,
                  installable_rhea_count: 0,
                  installable_other_count: 0,
                  applicable_rhsa_count: 0,
                  applicable_rhba_count: 0,
                  applicable_rhea_count: 0,
                  applicable_other_count: 0,
                  baseline_id: 0,
                },
              },
            ],
            links: { first: '', last: '' },
            meta: {
              total_items: 2,
              limit: 20,
              offset: 0,
              has_systems: true,
              subtotals: { patched: 0, stale: 0, unpatched: 0 },
            },
          },
        });
      });
    });

    await test.step('Navigate to the template detail and open the assign modal', async () => {
      await page.goto(`/insights/content/templates/${templateUUID}/systems/assign`);
      await closeGenericPopupsIfExist(page);

      const modal = page.getByRole('dialog', { name: 'Assign template to systems' });
      await expect(modal).toBeVisible({ timeout: MODAL_VISIBILITY_TIMEOUT_MS });
    });

    await test.step('Verify both systems are displayed', async () => {
      await expect(page.getByText(normalSystem)).toBeVisible();
      await expect(page.getByText(imageModeSystem)).toBeVisible();
    });

    await test.step('Verify normal system checkbox is enabled and image mode system checkbox is disabled', async () => {
      const normalRow = await getRowByNameOrUrl(page, normalSystem);
      const imageModeRow = await getRowByNameOrUrl(page, imageModeSystem);

      await expect(normalRow.getByRole('checkbox')).toBeEnabled();
      await expect(imageModeRow.getByRole('checkbox')).toBeDisabled();
    });

    await test.step('Verify warning icon is present on the image mode system row', async () => {
      const imageModeRow = await getRowByNameOrUrl(page, imageModeSystem);
      const warningIcon = imageModeRow.getByTestId('system-list-warning-icon');
      await expect(warningIcon).toBeVisible();
    });

    await test.step('Verify tooltip text on hover over the warning icon', async () => {
      const imageModeRow = await getRowByNameOrUrl(page, imageModeSystem);
      const warningIcon = imageModeRow.getByTestId('system-list-warning-icon');
      await warningIcon.hover();

      await expect(page.getByText('This system is in image mode')).toBeVisible();
    });
  });
});
