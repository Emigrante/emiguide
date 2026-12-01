import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface AppInfo {
  version: string;
  /** Short git commit the build was made from. */
  commit: string | null;
  /** When the Docker image was built (ISO), null when running from source. */
  buildDate: string | null;
}

function readPackageVersion(): string {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')) as { version?: string };
    return pkg.version || '0.0.0';
  } catch {
    return '0.0.0';
  }
}

function readGitCommit(): string | null {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000 }).toString().trim() || null;
  } catch {
    return null;
  }
}

/**
 * Version information. In Docker it comes from build arguments set by the GitHub workflow
 * (APP_VERSION, APP_COMMIT, BUILD_DATE); when running from source, from package.json and git.
 */
export const APP_INFO: AppInfo = {
  version: (process.env.APP_VERSION || '').trim() || readPackageVersion(),
  commit: (process.env.APP_COMMIT || '').trim().slice(0, 7) || readGitCommit(),
  buildDate: (process.env.BUILD_DATE || '').trim() || null,
};

/**
 * Name of the main script in the built frontend (e.g. "index-B2x9.js"). It changes with every build,
 * so the browser can compare it with the script it is running and reload when the app was updated.
 * Null when running with the Vite dev server.
 */
export function frontendBuild(): string | null {
  if (process.env.NODE_ENV !== 'production') return null;
  try {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'dist', 'index.html'), 'utf8');
    return /\/assets\/(index-[\w-]+\.js)/.exec(html)?.[1] ?? null;
  } catch {
    return null;
  }
}
