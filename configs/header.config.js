import { defineConfig } from '@playwright/test';
import stageConfig from './stage.config.js';
import prodConfig from './prod.config.js';

const ENV = process.env.TEST_ENV || 'stage';
const envConfig = ENV === 'prod' ? prodConfig : stageConfig;
console.log(`🌍 Running tests on environment: ${ENV}`);
console.log(`🌍 Base URL: ${envConfig.baseURL}`);

export default defineConfig({
  testDir: '../tests',
  testMatch: 'header/**/*.test.js',
  fullyParallel: true,
  retries: 1,
  workers: 1, // Run header tests sequentially for better reliability
  reporter: 'html',
  use: {
    baseURL: envConfig.baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        viewport: { width: 1920, height: 1080 },
        deviceScaleFactor: 1,
      },
    },
  ],
});
