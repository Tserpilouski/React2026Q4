import type { Page } from '@playwright/test';
import { fakeApi } from '../../src/test/fixtures.ts';

export class CatalogPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /** The API is mocked so that the specs do not depend on the network. */
  async open(path = '/') {
    await this.page.route('https://rickandmortyapi.com/api/**', (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.includes('/avatar/')) return route.abort();
      const { status, body } = fakeApi(url);
      return route.fulfill({ status, json: body });
    });
    await this.page.goto(path);
  }

  item(name: string) {
    return this.page.getByRole('link', { name });
  }

  details() {
    return this.page.getByRole('complementary', { name: 'Character details' });
  }

  button(name: 'Next' | 'Previous' | 'Search') {
    return this.page.getByRole('button', { name, exact: true });
  }

  async search(value: string) {
    await this.page.getByRole('searchbox').fill(value);
    await this.button('Search').click();
  }
}
