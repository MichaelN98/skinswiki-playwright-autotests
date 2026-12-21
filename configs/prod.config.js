import { defineConfig } from '@playwright/test';

export default {
  baseURL: 'https://wiki.skin.club/',
  env: {
    API_BASE_URL: 'https://gate.skin.club/wiki/api/',
  },
};
