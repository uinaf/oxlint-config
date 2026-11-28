interface Page {
  url: string;
}

interface Fixtures {
  baseURL: string;
}

type Use = (page: Page) => Promise<void>;

declare const base: {
  extend: (fixtures: { page: (fixtures: Fixtures, use: Use) => Promise<void> }) => string;
};

export const test = base.extend({
  page: async ({ baseURL }, use) => {
    await use({ url: baseURL });
  },
});
