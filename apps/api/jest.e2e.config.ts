import type { Config } from 'jest'
const config: Config = {
  rootDir: '.',
  testMatch: ['<rootDir>/tests/e2e/**/*.e2e-spec.ts'],
  transform: { '^.+\\.ts$': 'ts-jest' },
  moduleFileExtensions: ['ts', 'js'],
  testEnvironment: 'node',
  globalSetup: '<rootDir>/tests/e2e/jest-global-setup.ts',
  setupFiles: ['<rootDir>/tests/e2e/jest-set-env.js'],
  testTimeout: 60000,
  clearMocks: true,
  forceExit: true,
}
export default config
