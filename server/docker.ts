import fs from 'node:fs';

/**
 * Whether Guiderr runs in a container. Inside a container, localhost is the container itself, so an
 * address like http://localhost:5055 never reaches a service on the host.
 */
let inContainer: boolean | undefined;

export function runningInDocker(): boolean {
  if (inContainer === undefined) {
    inContainer =
      process.env.GUIDERR_IN_DOCKER === '1' ||
      fs.existsSync('/.dockerenv') ||
      fs.existsSync('/run/.containerenv') ||
      (() => {
        try {
          return /docker|containerd|kubepods|libpod/.test(fs.readFileSync('/proc/1/cgroup', 'utf8'));
        } catch {
          return false;
        }
      })();
  }
  return inContainer;
}

/** The Docker host as seen from the container: the default gateway, e.g. 172.17.0.1. Null outside Linux. */
export function dockerGateway(): string | null {
  try {
    const lines = fs.readFileSync('/proc/net/route', 'utf8').trim().split('\n').slice(1);
    for (const line of lines) {
      const [, destination, gateway] = line.trim().split(/\s+/);
      if (destination === '00000000' && gateway && gateway !== '00000000') {
        // Little-endian hex: 010011AC is 172.17.0.1.
        const n = parseInt(gateway, 16);
        return [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255].join('.');
      }
    }
  } catch {
    // not Linux, or /proc not readable
  }
  return null;
}

/** localhost, 127.x.x.x, ::1 or 0.0.0.0. */
export function isLoopbackHost(host: string): boolean {
  return /^(localhost|127(\.\d{1,3}){3}|\[::1\]|::1|0\.0\.0\.0)$/i.test(host);
}

/** A bare name such as "overseerr" (a container name), not an IP address or a domain. */
export function isBareName(host: string): boolean {
  return /^[a-z0-9][a-z0-9_-]*$/i.test(host) && !/^\d+$/.test(host) && !isLoopbackHost(host);
}
