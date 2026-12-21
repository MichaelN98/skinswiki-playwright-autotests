import { defineConfig } from '@playwright/test';

export default {
  baseURL: 'https://skinswiki-frontend.stage.jamson-sc.dev/',
  env: {
    API_BASE_URL: 'https://gate.stage.jamson-sc.dev/wiki/api',
  },
};
