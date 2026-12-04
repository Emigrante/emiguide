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

// --- Finding a service from where Guiderr runs ----------------------------------

/** A usual container name for a service and the port it listens on inside its container. */
export interface ContainerGuess {
  name: string;
  port: string;
}

export interface HostEnv {
  inDocker: boolean;
  gateway: string | null;
}

const currentEnv = (): HostEnv => ({ inDocker: runningInDocker(), gateway: dockerGateway() });
const trimSlash = (url: string) => url.replace(/\/+$/, '');

/**
 * The addresses to try for what the admin typed, best guess first. Inside Docker, localhost is the
 * Guiderr container itself, so the Docker host and the usual container names are tried instead; a
 * container name that cannot be reached is also tried on the Docker host. Outside Docker, a container
 * name cannot be looked up, so this machine is tried as well. An IP address or domain is used as typed.
 */
export function addressCandidates(base: string, containers: ContainerGuess[], env: HostEnv = currentEnv()): string[] {
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    return [base];
  }
  const withHost = (host: string, port?: string) => {
    const u = new URL(url.href);
    if (port) {
      u.protocol = 'http:';
      u.port = port;
    }
    u.hostname = host;
    return trimSlash(u.href);
  };
  const host = url.hostname;
  const list: string[] = [];
  if (env.inDocker && isLoopbackHost(host)) {
    if (env.gateway) list.push(withHost(env.gateway));
    list.push(withHost('host.docker.internal'));
    for (const c of containers) list.push(withHost(c.name, c.port));
    list.push(base);
  } else if (env.inDocker && isBareName(host)) {
    list.push(base);
    if (env.gateway) list.push(withHost(env.gateway));
    list.push(withHost('host.docker.internal'));
  } else if (!env.inDocker && isBareName(host)) {
    list.push(base, withHost('127.0.0.1'));
  } else {
    list.push(base);
  }
  return [...new Set(list.map(trimSlash))];
}

export interface FoundAddress {
  /** The address to use: the first one that answered, else the typed one. */
  base: string;
  /** The other addresses tried, when none of them answered. */
  tried: string[];
}

/** Results per typed address, so a search runs once and not on every call. */
const found = new Map<string, { expires: number; value: Promise<FoundAddress> }>();
const FOUND_TTL = 30 * 60 * 1000;
const NOT_FOUND_TTL = 60 * 1000;

/**
 * Works out which address reaches a service from where Guiderr runs (see addressCandidates). `probe`
 * says whether the service answers at an address; all candidates are probed at once and the first
 * one in order that answered wins. `key` identifies the typed address (and anything else that
 * changes the answer, such as the API key).
 */
export function findAddress(
  key: string,
  base: string,
  containers: ContainerGuess[],
  probe: (base: string) => Promise<boolean>
): Promise<FoundAddress> {
  const typed = trimSlash(base);
  const candidates = addressCandidates(typed, containers);
  if (candidates.length === 1) return Promise.resolve({ base: typed, tried: [] });
  const now = Date.now();
  const hit = found.get(key);
  if (hit && hit.expires > now) return hit.value;
  const value = (async (): Promise<FoundAddress> => {
    // All at once, but in order: the first that answers wins as soon as the ones before it have failed.
    const answers = candidates.map((c) => probe(c).catch(() => false));
    for (let i = 0; i < candidates.length; i++) {
      if (await answers[i]) return { base: candidates[i], tried: [] };
    }
    return { base: typed, tried: candidates.filter((c) => c !== typed) };
  })();
  found.set(key, { expires: now + FOUND_TTL, value });
  // Nothing answered: look again soon (the service may just be starting).
  void value.then((r) => {
    if (r.tried.length && found.get(key)?.value === value) found.set(key, { expires: Date.now() + NOT_FOUND_TTL, value });
  });
  return value;
}

/** Forgets what was found for a typed address, e.g. when the found one stops answering. */
export function forgetAddress(key: string): void {
  found.delete(key);
}
