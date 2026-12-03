#!/usr/bin/env bash
# Guiderr installer for Linux.
#
#   curl -fsSL https://raw.githubusercontent.com/Emigrante/guiderr/main/install.sh | sudo bash
#
# Detects the Linux distribution (or lets you choose it), installs Guiderr with Docker or as a Node.js
# service, and can set up Nginx, Apache or Caddy in front of it, with HTTPS from Let's Encrypt.
# Run it again to update. Run with --help for all options.
set -euo pipefail

REPO_URL="https://github.com/Emigrante/guiderr"
RAW_URL="https://raw.githubusercontent.com/Emigrante/guiderr/main"
IMAGE="ghcr.io/emigrante/guiderr:latest"
NODE_DIST="https://nodejs.org/dist/latest-v24.x"
NODE_PRIVATE_DIR="/usr/local/lib/guiderr-node"
SERVICE_USER="guiderr"
CONTAINER_UID="1000"   # the image runs as the user "node"

METHOD=""        # docker | node
DISTRO=""        # debian | fedora | rhel | arch | suse | alpine
WEBSERVER=""     # none | nginx | apache | caddy
DOMAIN=""
EMAIL=""
HTTPS=""         # yes | no
PORT=""
INSTALL_DIR="/opt/guiderr"
TIMEZONE=""
ASSUME_YES=0
DRY_RUN=0
UPDATE_ONLY=0
OS_RELEASE="${GUIDERR_OS_RELEASE:-/etc/os-release}"
ORIGINAL_ARGS=("$@")

# --- Output -----------------------------------------------------------------

if [ -t 1 ]; then
  BOLD=$'\e[1m'; DIM=$'\e[2m'; RED=$'\e[31m'; GREEN=$'\e[32m'; YELLOW=$'\e[33m'; BLUE=$'\e[34m'; RESET=$'\e[0m'
else
  BOLD=""; DIM=""; RED=""; GREEN=""; YELLOW=""; BLUE=""; RESET=""
fi
step() { printf '\n%s==>%s %s%s%s\n' "$BLUE" "$RESET" "$BOLD" "$*" "$RESET"; }
info() { printf '    %s\n' "$*"; }
ok() { printf '    %s✓%s %s\n' "$GREEN" "$RESET" "$*"; }
warn() { printf '    %s!%s %s\n' "$YELLOW" "$RESET" "$*" >&2; }
die() { printf '\n%sError:%s %s\n' "$RED" "$RESET" "$*" >&2; exit 1; }

usage() {
  cat <<'EOF'
Guiderr installer

Usage: install.sh [options]
       curl -fsSL https://raw.githubusercontent.com/Emigrante/guiderr/main/install.sh | sudo bash -s -- [options]

Without options the installer asks for everything it needs and suggests sensible defaults.

Options:
  --method docker|node     Run Guiderr in Docker (default on x86_64) or as a Node.js service
  --distro NAME            Skip detection: debian, fedora, rhel, arch, suse or alpine
  --webserver NAME         Reverse proxy in front of Guiderr: none, nginx, apache or caddy
  --domain NAME            Domain name for the web server, e.g. media.example.com
  --email ADDRESS          E-mail for Let's Encrypt (Nginx and Apache)
  --no-https               Do not set up HTTPS
  --port PORT              Port Guiderr listens on (default 3000)
  --dir PATH               Install folder (default /opt/guiderr)
  --timezone ZONE          Time zone, e.g. Europe/Oslo (default: the server's)
  --update                 Only update an existing installation to the newest version
  -y, --yes                Do not ask; use the options given and defaults for the rest
  --dry-run                Show what would be done without changing anything
  -h, --help               Show this help
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --method) METHOD="${2:-}"; shift 2 ;;
    --distro) DISTRO="${2:-}"; shift 2 ;;
    --webserver) WEBSERVER="${2:-}"; shift 2 ;;
    --domain) DOMAIN="${2:-}"; shift 2 ;;
    --email) EMAIL="${2:-}"; shift 2 ;;
    --no-https) HTTPS="no"; shift ;;
    --port) PORT="${2:-}"; shift 2 ;;
    --dir) INSTALL_DIR="${2:-}"; shift 2 ;;
    --timezone) TIMEZONE="${2:-}"; shift 2 ;;
    --update) UPDATE_ONLY=1; shift ;;
    -y | --yes) ASSUME_YES=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h | --help) usage; exit 0 ;;
    *) usage >&2; die "Unknown option: $1" ;;
  esac
done

case "$METHOD" in "" | docker | node) ;; *) die "--method must be docker or node" ;; esac
case "$DISTRO" in "" | debian | fedora | rhel | arch | suse | alpine) ;; *) die "--distro must be debian, fedora, rhel, arch, suse or alpine" ;; esac
case "$WEBSERVER" in "" | none | nginx | apache | caddy) ;; apache2 | httpd) WEBSERVER="apache" ;; *) die "--webserver must be none, nginx, apache or caddy" ;; esac
if [ -n "$PORT" ] && ! [[ "$PORT" =~ ^[0-9]+$ && "$PORT" -ge 1 && "$PORT" -le 65535 ]]; then die "--port must be a number from 1 to 65535"; fi

# --- Questions --------------------------------------------------------------
# Answers are read from the terminal, so this also works when the script is piped into bash.

# GUIDERR_INPUT is for testing: a file with the answers, one per line.
TTY="${GUIDERR_INPUT:-}"
if [ "$ASSUME_YES" -eq 0 ] && [ -z "$TTY" ]; then
  if [ -t 0 ]; then TTY="/dev/stdin"; elif { : </dev/tty; } 2>/dev/null; then TTY="/dev/tty"; else ASSUME_YES=1; fi
fi
[ -n "$TTY" ] && [ "$ASSUME_YES" -eq 0 ] && exec 3<"$TTY"

# ask "Question" "default" -> REPLY
ask() {
  REPLY="$2"
  [ "$ASSUME_YES" -eq 1 ] && return 0
  local answer
  if [ -n "$2" ]; then printf '    %s %s[%s]%s: ' "$1" "$DIM" "$2" "$RESET"; else printf '    %s: ' "$1"; fi
  IFS= read -r answer <&3 || true
  [ -n "$answer" ] && REPLY="$answer"
  return 0
}

# confirm "Question" y|n -> exit status
confirm() {
  local def="$2" answer hint="[Y/n]"
  [ "$def" = "n" ] && hint="[y/N]"
  if [ "$ASSUME_YES" -eq 1 ]; then [ "$def" = "y" ]; return; fi
  printf '    %s %s%s%s ' "$1" "$DIM" "$hint" "$RESET"
  IFS= read -r answer <&3 || true
  answer="${answer:-$def}"
  [[ "$answer" =~ ^[YyJj] ]]
}

# choose "Question" default_value value1 "label1" value2 "label2" … -> CHOICE
choose() {
  local question="$1" def="$2"; shift 2
  local values=() labels=() i defnum=1 answer
  while [ $# -gt 0 ]; do values+=("$1"); labels+=("$2"); shift 2; done
  for i in "${!values[@]}"; do [ "${values[$i]}" = "$def" ] && defnum=$((i + 1)); done
  CHOICE="${values[$((defnum - 1))]}"
  [ "$ASSUME_YES" -eq 1 ] && return 0
  printf '    %s\n' "$question"
  for i in "${!values[@]}"; do
    if [ $((i + 1)) -eq "$defnum" ]; then
      printf '      %s%d)%s %s %s(default)%s\n' "$BOLD" $((i + 1)) "$RESET" "${labels[$i]}" "$DIM" "$RESET"
    else
      printf '      %s%d)%s %s\n' "$BOLD" $((i + 1)) "$RESET" "${labels[$i]}"
    fi
  done
  while true; do
    printf '    Choose 1-%d %s[%d]%s: ' "${#values[@]}" "$DIM" "$defnum" "$RESET"
    IFS= read -r answer <&3 || true
    answer="${answer:-$defnum}"
    if [[ "$answer" =~ ^[0-9]+$ ]] && [ "$answer" -ge 1 ] && [ "$answer" -le "${#values[@]}" ]; then
      CHOICE="${values[$((answer - 1))]}"
      return 0
    fi
  done
}

# --- Running commands ---------------------------------------------------------

run() {
  if [ "$DRY_RUN" -eq 1 ]; then printf '    %s+ %s%s\n' "$DIM" "$*" "$RESET"; return 0; fi
  "$@"
}

# write_file PATH < content (backs up a file it replaces, once)
write_file() {
  local path="$1" content
  content="$(cat)"
  if [ "$DRY_RUN" -eq 1 ]; then
    printf '    %s+ write %s:%s\n' "$DIM" "$path" "$RESET"
    printf '%s\n' "$content" | sed 's/^/        /'
    return 0
  fi
  mkdir -p "$(dirname "$path")"
  if [ -f "$path" ] && [ ! -f "$path.guiderr-backup" ] && [ "$(cat "$path")" != "$content" ]; then
    cp -p "$path" "$path.guiderr-backup"
  fi
  printf '%s\n' "$content" >"$path"
}

have() { command -v "$1" >/dev/null 2>&1; }

has_systemd() { [ -d /run/systemd/system ] && have systemctl; }

# Starts a service now and at boot.
service_enable() {
  if has_systemd; then
    run systemctl enable --now "$1"
  elif have rc-update; then
    run rc-update add "$1" default
    run rc-service "$1" start || true
  else
    warn "Could not enable the service $1; start it yourself."
  fi
}

service_reload() {
  if has_systemd; then
    run systemctl reload-or-restart "$1"
  elif have rc-service; then
    run rc-service "$1" reload || run rc-service "$1" restart
  fi
}

service_restart() {
  if has_systemd; then run systemctl restart "$1"; elif have rc-service; then run rc-service "$1" restart; fi
}

service_active() {
  if has_systemd; then systemctl is-active --quiet "$1" 2>/dev/null; elif have rc-service; then rc-service "$1" status >/dev/null 2>&1; else return 1; fi
}

APT_UPDATED=0
pkg_install() {
  case "$DISTRO" in
    debian)
      if [ "$APT_UPDATED" -eq 0 ]; then run apt-get update -qq; APT_UPDATED=1; fi
      run env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "$@"
      ;;
    fedora | rhel) run dnf install -y -q "$@" ;;
    arch) run pacman -Syu --needed --noconfirm "$@" ;;
    suse) run zypper --non-interactive --quiet install "$@" ;;
    alpine) run apk add --no-cache "$@" ;;
  esac
}

# set_env FILE KEY VALUE: sets KEY=VALUE in a .env file.
set_env() {
  local file="$1" key="$2" value="$3"
  if [ "$DRY_RUN" -eq 1 ]; then printf '    %s+ set %s=%s in %s%s\n' "$DIM" "$key" "$value" "$file" "$RESET"; return 0; fi
  touch "$file"
  if grep -q "^${key}=" "$file"; then
    sed -i "s|^${key}=.*|${key}=${value}|" "$file"
  else
    printf '%s=%s\n' "$key" "$value" >>"$file"
  fi
}

# --- Checks -------------------------------------------------------------------

if [ "$DRY_RUN" -eq 0 ]; then
  [ "$(uname -s)" = "Linux" ] || die "This installer is for Linux. See $REPO_URL/blob/main/docs/GUIDE.md for other systems."
  if [ "$(id -u)" -ne 0 ]; then
    if [ -f "$0" ] && have sudo; then exec sudo bash "$0" "${ORIGINAL_ARGS[@]}"; fi
    die "Run the installer as root, e.g.: curl -fsSL $RAW_URL/install.sh | sudo bash"
  fi
  have curl || die "curl is missing. Install it first (e.g. apt install curl, dnf install curl or apk add curl)."
fi

ARCH="$(uname -m)"

printf '\n%sGuiderr installer%s\n' "$BOLD" "$RESET"
[ "$DRY_RUN" -eq 1 ] && warn "Dry run: nothing is changed."

# --- Distribution -------------------------------------------------------------

OS_ID=""; OS_LIKE=""; OS_NAME=""; OS_VERSION=""; OS_CODENAME=""; OS_UBUNTU_CODENAME=""; OS_DEBIAN_CODENAME=""
if [ -r "$OS_RELEASE" ]; then
  # shellcheck disable=SC1090
  eval "$(
    . "$OS_RELEASE"
    printf 'OS_ID=%q OS_LIKE=%q OS_NAME=%q OS_VERSION=%q OS_CODENAME=%q OS_UBUNTU_CODENAME=%q OS_DEBIAN_CODENAME=%q\n' \
      "${ID:-}" "${ID_LIKE:-}" "${PRETTY_NAME:-${NAME:-}}" "${VERSION_ID:-}" "${VERSION_CODENAME:-}" "${UBUNTU_CODENAME:-}" "${DEBIAN_CODENAME:-}"
  )"
fi

detect_distro() {
  local words=" $OS_ID $OS_LIKE "
  case "$words" in
    *" alpine "*) echo alpine ;;
    *" arch "* | *" archlinux "* | *" manjaro "* | *" endeavouros "*) echo arch ;;
    *" suse "* | *" opensuse "* | *" sles "* | *opensuse-*) echo suse ;;
    *" fedora "*) if [ "$OS_ID" = "fedora" ]; then echo fedora; else echo rhel; fi ;;
    *" rhel "* | *" centos "*) echo rhel ;;
    *" debian "* | *" ubuntu "*) echo debian ;;
    *) echo "" ;;
  esac
}

step "Linux distribution"
DETECTED="$(detect_distro)"
if [ -z "$DISTRO" ]; then
  if [ -n "$DETECTED" ]; then
    info "Detected: ${OS_NAME:-$OS_ID}"
    DISTRO="$DETECTED"
    if [ "$ASSUME_YES" -eq 0 ] && ! confirm "Is that right?" y; then DISTRO=""; fi
  else
    [ "$ASSUME_YES" -eq 1 ] && die "Could not detect the distribution. Use --distro."
    warn "Could not detect the distribution${OS_NAME:+ ($OS_NAME)}."
  fi
  if [ -z "$DISTRO" ]; then
    choose "Which kind of Linux is this?" "${DETECTED:-debian}" \
      debian "Debian, Ubuntu, Linux Mint, Raspberry Pi OS or another Debian-based system" \
      fedora "Fedora" \
      rhel "RHEL, Rocky Linux, AlmaLinux or CentOS Stream" \
      arch "Arch Linux, Manjaro or EndeavourOS" \
      suse "openSUSE Leap, openSUSE Tumbleweed or SLES" \
      alpine "Alpine Linux"
    DISTRO="$CHOICE"
  fi
fi
ok "Using the $DISTRO family"

# --- Existing installation ------------------------------------------------------

EXISTING=""
if [ -f "$INSTALL_DIR/docker-compose.yml" ]; then EXISTING="docker"; elif [ -d "$INSTALL_DIR/.git" ]; then EXISTING="node"; fi

if [ -n "$EXISTING" ] && [ "$UPDATE_ONLY" -eq 0 ]; then
  step "Existing installation"
  info "Guiderr is already installed in $INSTALL_DIR ($EXISTING)."
  if confirm "Only update it to the newest version?" y; then UPDATE_ONLY=1; fi
fi
if [ "$UPDATE_ONLY" -eq 1 ]; then
  [ -n "$EXISTING" ] || die "No installation found in $INSTALL_DIR. Use --dir, or leave out --update to install."
  METHOD="$EXISTING"
fi

# --- Choices --------------------------------------------------------------------

if [ "$UPDATE_ONLY" -eq 0 ]; then
  step "How Guiderr runs"
  DOCKER_OK=1
  [ "$ARCH" = "x86_64" ] || DOCKER_OK=0
  if [ -z "$METHOD" ]; then
    if [ "$DISTRO" = "alpine" ]; then
      METHOD="docker"
    elif [ "$DOCKER_OK" -eq 0 ]; then
      info "The Docker image is built for x86_64 only, and this machine is $ARCH."
      METHOD="node"
    else
      choose "Install Guiderr with" docker \
        docker "Docker (recommended): the ready-made image, easy to update" \
        node "Node.js: from source, as a system service"
      METHOD="$CHOICE"
    fi
  fi
  [ "$METHOD" = "docker" ] && [ "$DOCKER_OK" -eq 0 ] && die "The Docker image only exists for x86_64 (this is $ARCH). Use --method node."
  [ "$METHOD" = "node" ] && [ "$DISTRO" = "alpine" ] && die "On Alpine, use Docker (--method docker)."
  [ "$METHOD" = "node" ] && [ "$DRY_RUN" -eq 0 ] && ! has_systemd && die "The Node.js install needs systemd. Use Docker instead."
  ok "Method: $METHOD"

  # Port and time zone
  if [ -z "$PORT" ]; then ask "Port for Guiderr" 3000; PORT="$REPLY"; fi
  [[ "$PORT" =~ ^[0-9]+$ ]] || die "The port must be a number."
  if [ -z "$TIMEZONE" ]; then
    detected_tz=""
    if have timedatectl; then detected_tz="$(timedatectl show -p Timezone --value 2>/dev/null || true)"; fi
    if [ -z "$detected_tz" ] && [ -L /etc/localtime ]; then detected_tz="$(readlink /etc/localtime | sed 's|.*/zoneinfo/||' || true)"; fi
    if [ -z "$detected_tz" ] && [ -r /etc/timezone ]; then detected_tz="$(cat /etc/timezone)"; fi
    ask "Time zone" "${detected_tz:-UTC}"
    TIMEZONE="$REPLY"
  fi

  # Web server
  step "Web server (reverse proxy)"
  installed=""
  if have nginx; then installed="nginx"; elif have apache2 || have httpd; then installed="apache"; elif have caddy; then installed="caddy"; fi
  if [ -z "$WEBSERVER" ]; then
    info "A web server in front of Guiderr gives it a domain name and HTTPS. Without one, Guiderr is"
    info "reached directly on port $PORT, which is fine at home."
    [ -n "$installed" ] && info "Found on this server: $installed"
    choose "Web server" "${installed:-none}" \
      none "None: open Guiderr directly on http://<server-ip>:$PORT" \
      nginx "Nginx" \
      apache "Apache (apache2 / httpd)" \
      caddy "Caddy (HTTPS set up automatically)"
    WEBSERVER="$CHOICE"
  fi
  if [ "$WEBSERVER" != "none" ]; then
    while [ -z "$DOMAIN" ]; do
      [ "$ASSUME_YES" -eq 1 ] && die "--domain is needed with --webserver $WEBSERVER."
      ask "Domain name for Guiderr (e.g. media.example.com)" ""
      DOMAIN="$REPLY"
    done
    [[ "$DOMAIN" =~ ^[A-Za-z0-9.-]+$ ]] || die "That does not look like a domain name: $DOMAIN"
    if [ -z "$HTTPS" ]; then
      info "HTTPS needs the domain to point at this server and ports 80 and 443 open from the internet."
      if confirm "Set up HTTPS with a free Let's Encrypt certificate?" y; then HTTPS="yes"; else HTTPS="no"; fi
    fi
    if [ "$HTTPS" = "yes" ] && [ "$WEBSERVER" != "caddy" ] && [ -z "$EMAIL" ]; then
      ask "E-mail for Let's Encrypt (expiry notices)" ""
      EMAIL="$REPLY"
      [ -n "$EMAIL" ] || { warn "No e-mail given; HTTPS is skipped. Run certbot later."; HTTPS="no"; }
    fi
    for other in nginx apache caddy; do
      [ "$other" = "$WEBSERVER" ] && continue
      svc="$other"; [ "$other" = "apache" ] && svc="$([ "$DISTRO" = "fedora" ] || [ "$DISTRO" = "rhel" ] || [ "$DISTRO" = "arch" ] && echo httpd || echo apache2)"
      if service_active "$svc"; then warn "$other is running too. Only one web server can use ports 80 and 443."; fi
    done
  fi
  [ -n "$HTTPS" ] || HTTPS="no"

  step "Summary"
  info "Distribution:  $DISTRO (${OS_NAME:-unknown})"
  info "Method:        $METHOD"
  info "Folder:        $INSTALL_DIR"
  info "Port:          $PORT"
  info "Time zone:     $TIMEZONE"
  if [ "$WEBSERVER" = "none" ]; then info "Web server:    none"; else info "Web server:    $WEBSERVER for $DOMAIN (HTTPS: $HTTPS)"; fi
  if [ "$ASSUME_YES" -eq 0 ]; then confirm "Install now?" y || die "Cancelled."; fi
fi

# --- Docker -------------------------------------------------------------------

COMPOSE=(docker compose)

install_docker() {
  if have docker && docker compose version >/dev/null 2>&1; then
    ok "Docker and Docker Compose are installed"
    service_enable docker
    return
  fi
  step "Installing Docker"
  case "$DISTRO" in
    debian)
      local base codename
      case " $OS_ID $OS_LIKE " in
        *" ubuntu "*) base="ubuntu"; codename="${OS_UBUNTU_CODENAME:-$OS_CODENAME}" ;;
        *) base="debian"; codename="${OS_DEBIAN_CODENAME:-$OS_CODENAME}" ;;
      esac
      [ -n "$codename" ] || die "Could not find the release name for the Docker repository. Install Docker yourself and run the installer again."
      pkg_install ca-certificates curl
      run install -m 0755 -d /etc/apt/keyrings
      run curl -fsSL "https://download.docker.com/linux/$base/gpg" -o /etc/apt/keyrings/docker.asc
      run chmod a+r /etc/apt/keyrings/docker.asc
      write_file /etc/apt/sources.list.d/docker.list <<EOF
deb [arch=$(dpkg --print-architecture 2>/dev/null || echo amd64) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/$base $codename stable
EOF
      APT_UPDATED=0
      pkg_install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
      ;;
    fedora | rhel)
      local repo="fedora"
      if [ "$DISTRO" = "rhel" ]; then if [ "$OS_ID" = "rhel" ]; then repo="rhel"; else repo="centos"; fi; fi
      run curl -fsSL "https://download.docker.com/linux/$repo/docker-ce.repo" -o /etc/yum.repos.d/docker-ce.repo
      # --allowerasing replaces podman-docker and runc where they are installed.
      run dnf install -y -q --allowerasing docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
      ;;
    arch) pkg_install docker docker-compose ;;
    suse) pkg_install docker docker-compose ;;
    alpine) pkg_install docker docker-cli-compose ;;
  esac
  service_enable docker
  if [ "$DRY_RUN" -eq 0 ] && ! docker compose version >/dev/null 2>&1; then
    if have docker-compose; then COMPOSE=(docker-compose); else die "Docker Compose did not install. Install it and run the installer again."; fi
  fi
  ok "Docker is installed"
}

install_with_docker() {
  install_docker
  step "Installing Guiderr (Docker)"
  run mkdir -p "$INSTALL_DIR/data"
  run chown "$CONTAINER_UID:$CONTAINER_UID" "$INSTALL_DIR/data"
  if [ -f "$INSTALL_DIR/docker-compose.yml" ]; then
    info "Keeping your docker-compose.yml"
  else
    run curl -fsSL "$RAW_URL/docker-compose.yml" -o "$INSTALL_DIR/docker-compose.yml"
  fi
  # Behind a web server, the port is only opened on this machine.
  if [ "$WEBSERVER" != "none" ]; then
    run sed -i 's|- "\${PORT:-3000}:3000"|- "127.0.0.1:${PORT:-3000}:3000"|' "$INSTALL_DIR/docker-compose.yml"
  else
    run sed -i 's|- "127.0.0.1:\${PORT:-3000}:3000"|- "${PORT:-3000}:3000"|' "$INSTALL_DIR/docker-compose.yml"
  fi
  set_env "$INSTALL_DIR/.env" PORT "$PORT"
  set_env "$INSTALL_DIR/.env" TZ "$TIMEZONE"
  update_docker
}

update_docker() {
  step "Starting the newest Guiderr"
  if [ "$DRY_RUN" -eq 0 ]; then cd "$INSTALL_DIR"; fi
  run "${COMPOSE[@]}" pull
  run "${COMPOSE[@]}" up -d
  run docker image prune -f >/dev/null || true
  ok "Guiderr runs as the container Guiderr ($IMAGE)"
}

# --- Node.js --------------------------------------------------------------------

NODE_BIN=""

version_ok() { # version_ok 22.18.0 -> true when >= 22.18
  local major minor
  IFS=. read -r major minor _ <<<"${1#v}"
  [ "${major:-0}" -gt 22 ] || { [ "${major:-0}" -eq 22 ] && [ "${minor:-0}" -ge 18 ]; }
}

install_node_runtime() {
  if have node && version_ok "$(node -v)"; then
    NODE_BIN="$(dirname "$(command -v node)")"
    ok "Node.js $(node -v) is installed"
    return
  fi
  if [ -x "$NODE_PRIVATE_DIR/bin/node" ] && version_ok "$("$NODE_PRIVATE_DIR/bin/node" -v)"; then
    NODE_BIN="$NODE_PRIVATE_DIR/bin"
    ok "Node.js $("$NODE_BIN/node" -v) is installed in $NODE_PRIVATE_DIR"
    return
  fi
  step "Installing Node.js 24 in $NODE_PRIVATE_DIR"
  local narch file sum tmp
  case "$ARCH" in
    x86_64) narch="x64" ;;
    aarch64 | arm64) narch="arm64" ;;
    armv7l) narch="armv7l" ;;
    *) die "No Node.js build for $ARCH." ;;
  esac
  NODE_BIN="$NODE_PRIVATE_DIR/bin"
  if [ "$DRY_RUN" -eq 1 ]; then run curl -fsSL "$NODE_DIST/node-v24.x.y-linux-$narch.tar.xz"; return; fi
  read -r sum file < <(curl -fsSL "$NODE_DIST/SHASUMS256.txt" | grep -E " node-v[0-9.]+-linux-$narch\.tar\.xz$") || true
  [ -n "$file" ] || die "Could not find Node.js for linux-$narch."
  tmp="$(mktemp -d)"
  curl -fsSL "$NODE_DIST/$file" -o "$tmp/$file"
  (cd "$tmp" && echo "$sum  $file" | sha256sum -c --quiet) || die "The Node.js download did not match its checksum."
  rm -rf "$NODE_PRIVATE_DIR"
  mkdir -p "$NODE_PRIVATE_DIR"
  tar -xJf "$tmp/$file" -C "$NODE_PRIVATE_DIR" --strip-components=1
  rm -rf "$tmp"
  ok "Node.js $("$NODE_BIN/node" -v)"
}

as_service_user() {
  local cmd="cd '$INSTALL_DIR' && $*"
  if [ "$DRY_RUN" -eq 1 ]; then printf '    %s+ (as %s) %s%s\n' "$DIM" "$SERVICE_USER" "$*" "$RESET"; return 0; fi
  if have runuser; then
    runuser -u "$SERVICE_USER" -- env HOME="$INSTALL_DIR" PATH="$NODE_BIN:$PATH" sh -c "$cmd"
  else
    su -s /bin/sh "$SERVICE_USER" -c "HOME='$INSTALL_DIR' PATH='$NODE_BIN:$PATH'; export HOME PATH; $cmd"
  fi
}

install_with_node() {
  step "Installing tools"
  case "$DISTRO" in
    debian) pkg_install git curl ca-certificates tar xz-utils ;;
    *) pkg_install git curl ca-certificates tar xz ;;
  esac
  install_node_runtime

  step "Installing Guiderr (Node.js)"
  if ! id "$SERVICE_USER" >/dev/null 2>&1; then
    run useradd --system --home-dir "$INSTALL_DIR" --shell "$(command -v nologin || echo /bin/false)" "$SERVICE_USER"
  fi
  if [ ! -d "$INSTALL_DIR/.git" ]; then
    if [ -d "$INSTALL_DIR" ] && [ -n "$(ls -A "$INSTALL_DIR" 2>/dev/null)" ]; then die "$INSTALL_DIR is not empty. Choose another folder with --dir."; fi
    run mkdir -p "$INSTALL_DIR"
    run chown "$SERVICE_USER:$SERVICE_USER" "$INSTALL_DIR"
    as_service_user "git clone --depth 1 --branch main '$REPO_URL.git' ."
  fi
  update_node_app

  write_file /etc/systemd/system/guiderr.service <<EOF
[Unit]
Description=Guiderr
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=$SERVICE_USER
WorkingDirectory=$INSTALL_DIR
Environment=NODE_ENV=production
Environment=PORT=$PORT
Environment=HOST=$([ "$WEBSERVER" = "none" ] && echo 0.0.0.0 || echo 127.0.0.1)
Environment=TZ=$TIMEZONE
ExecStart=$NODE_BIN/node server.ts
Restart=always
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full

[Install]
WantedBy=multi-user.target
EOF
  run systemctl daemon-reload
  run systemctl enable guiderr
  run systemctl restart guiderr
  ok "Guiderr runs as the service guiderr"
}

update_node_app() {
  [ -n "$NODE_BIN" ] || install_node_runtime
  step "Building the newest Guiderr"
  as_service_user "git fetch --depth 1 origin main && git reset --hard origin/main"
  as_service_user "npm ci --no-audit --no-fund --loglevel=error && npm run build"
}

# --- Web servers ------------------------------------------------------------------

selinux_allow_proxy() {
  if have getenforce && [ "$(getenforce 2>/dev/null)" != "Disabled" ] && have setsebool; then
    run setsebool -P httpd_can_network_connect 1
  fi
}

setup_nginx() {
  step "Setting up Nginx"
  have nginx || pkg_install nginx
  local conf
  case "$DISTRO" in
    debian) conf="/etc/nginx/sites-available/guiderr.conf" ;;
    alpine) conf="/etc/nginx/http.d/guiderr.conf" ;;
    *) conf="/etc/nginx/conf.d/guiderr.conf" ;;
  esac
  write_file "$conf" <<EOF
# Guiderr, written by install.sh
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;

    client_max_body_size 10M;   # room for logo uploads

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 300s;
    }
}
EOF
  if [ "$DISTRO" = "debian" ]; then run ln -sf "$conf" /etc/nginx/sites-enabled/guiderr.conf; fi
  # Arch's stock nginx.conf does not read conf.d.
  if [ "$DISTRO" = "arch" ] && ! grep -q 'conf\.d/\*\.conf' /etc/nginx/nginx.conf 2>/dev/null; then
    run sed -i '0,/^\s*http\s*{/s||&\n    include /etc/nginx/conf.d/*.conf;|' /etc/nginx/nginx.conf
  fi
  selinux_allow_proxy
  run nginx -t
  service_enable nginx
  service_reload nginx
  if [ "$HTTPS" = "yes" ]; then
    case "$DISTRO" in
      arch | alpine) install_certbot certbot certbot-nginx ;;
      *) install_certbot certbot python3-certbot-nginx ;;
    esac
    run_certbot --nginx
  fi
}

apache_service() {
  case "$DISTRO" in fedora | rhel | arch) echo httpd ;; *) echo apache2 ;; esac
}

setup_apache() {
  step "Setting up Apache"
  local svc conf
  svc="$(apache_service)"
  case "$DISTRO" in
    debian) pkg_install apache2 ;;
    fedora | rhel) pkg_install httpd ;;
    arch) pkg_install apache ;;
    suse) pkg_install apache2 ;;
    alpine) pkg_install apache2 apache2-proxy ;;
  esac
  case "$DISTRO" in
    debian) conf="/etc/apache2/sites-available/guiderr.conf" ;;
    fedora | rhel) conf="/etc/httpd/conf.d/guiderr.conf" ;;
    arch) conf="/etc/httpd/conf/extra/guiderr.conf" ;;
    suse) conf="/etc/apache2/vhosts.d/guiderr.conf" ;;
    alpine) conf="/etc/apache2/conf.d/guiderr.conf" ;;
  esac
  write_file "$conf" <<EOF
# Guiderr, written by install.sh
<VirtualHost *:80>
    ServerName $DOMAIN

    ProxyPreserveHost On
    ProxyPass / http://127.0.0.1:$PORT/
    ProxyPassReverse / http://127.0.0.1:$PORT/
    RequestHeader set X-Forwarded-Proto expr=%{REQUEST_SCHEME}
    LimitRequestBody 10485760
</VirtualHost>
EOF
  case "$DISTRO" in
    debian)
      run a2enmod -q proxy proxy_http headers
      run a2ensite -q guiderr
      ;;
    suse)
      for mod in proxy proxy_http headers; do run a2enmod "$mod"; done
      ;;
    arch)
      run sed -i -E 's/^#(LoadModule (proxy_module|proxy_http_module|headers_module) )/\1/' /etc/httpd/conf/httpd.conf
      if ! grep -q 'conf/extra/guiderr.conf' /etc/httpd/conf/httpd.conf 2>/dev/null; then
        if [ "$DRY_RUN" -eq 1 ]; then run append "Include conf/extra/guiderr.conf" to /etc/httpd/conf/httpd.conf; else echo 'Include conf/extra/guiderr.conf' >>/etc/httpd/conf/httpd.conf; fi
      fi
      ;;
  esac
  selinux_allow_proxy
  if have apachectl; then run apachectl -t; elif have apache2ctl; then run apache2ctl -t; fi
  service_enable "$svc"
  service_reload "$svc"
  if [ "$HTTPS" = "yes" ]; then
    case "$DISTRO" in
      arch | alpine) install_certbot certbot certbot-apache ;;
      fedora | rhel) install_certbot certbot python3-certbot-apache mod_ssl ;;
      *) install_certbot certbot python3-certbot-apache ;;
    esac
    run_certbot --apache
  fi
}

install_certbot() {
  step "Installing Certbot"
  if [ "$DISTRO" = "rhel" ]; then
    if [ "$OS_ID" = "rhel" ]; then
      run dnf install -y -q "https://dl.fedoraproject.org/pub/epel/epel-release-latest-${OS_VERSION%%.*}.noarch.rpm" || true
    else
      pkg_install epel-release
    fi
  fi
  pkg_install "$@" || { warn "Certbot could not be installed. Set up HTTPS yourself later."; HTTPS="failed"; }
}

run_certbot() {
  [ "$HTTPS" = "yes" ] || return 0
  if run certbot "$1" --non-interactive --agree-tos --redirect -m "$EMAIL" -d "$DOMAIN"; then
    ok "HTTPS certificate for $DOMAIN"
  else
    warn "The certificate failed. Check that $DOMAIN points at this server and that ports 80 and 443 are open,"
    warn "then run: certbot $1 -d $DOMAIN"
    HTTPS="failed"
  fi
}

setup_caddy() {
  step "Setting up Caddy"
  if ! have caddy; then
    case "$DISTRO" in
      debian)
        if ! pkg_install caddy; then
          pkg_install debian-keyring debian-archive-keyring apt-transport-https curl gnupg
          if [ "$DRY_RUN" -eq 1 ]; then
            run curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key
          else
            curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
            curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' >/etc/apt/sources.list.d/caddy-stable.list
          fi
          APT_UPDATED=0
          pkg_install caddy
        fi
        ;;
      rhel)
        pkg_install 'dnf-command(copr)'
        run dnf copr enable -y @caddy/caddy
        pkg_install caddy
        ;;
      *) pkg_install caddy ;;
    esac
  fi
  local site="$DOMAIN"
  [ "$HTTPS" = "yes" ] || site="http://$DOMAIN"
  write_file /etc/caddy/guiderr.caddy <<EOF
# Guiderr, written by install.sh
$site {
    encode zstd gzip
    reverse_proxy 127.0.0.1:$PORT
}
EOF
  if ! grep -q 'import /etc/caddy/guiderr.caddy' /etc/caddy/Caddyfile 2>/dev/null; then
    if [ "$DRY_RUN" -eq 1 ]; then run append "import /etc/caddy/guiderr.caddy" to /etc/caddy/Caddyfile; else printf '\nimport /etc/caddy/guiderr.caddy\n' >>/etc/caddy/Caddyfile; fi
  fi
  selinux_allow_proxy
  run caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
  service_enable caddy
  service_reload caddy
  [ "$HTTPS" = "yes" ] && ok "Caddy gets the HTTPS certificate for $DOMAIN by itself"
  return 0
}

open_firewall() {
  local ports=("$@") p
  if have firewall-cmd && firewall-cmd --state >/dev/null 2>&1; then
    for p in "${ports[@]}"; do run firewall-cmd --quiet --permanent --add-port="$p/tcp"; done
    run firewall-cmd --quiet --reload
    ok "Opened port(s) ${ports[*]} in firewalld"
  elif have ufw && ufw status 2>/dev/null | grep -q "Status: active"; then
    for p in "${ports[@]}"; do run ufw allow "$p/tcp" >/dev/null; done
    ok "Opened port(s) ${ports[*]} in ufw"
  else
    info "No active firewall found (firewalld or ufw)."
  fi
}

wait_for_health() {
  [ "$DRY_RUN" -eq 1 ] && return 0
  local port="${PORT:-3000}" i
  for i in $(seq 1 60); do
    if curl -fsS "http://127.0.0.1:$port/api/health" >/dev/null 2>&1; then ok "Guiderr answers on port $port"; return 0; fi
    sleep 2
  done
  warn "Guiderr did not answer within two minutes. Check the log (see below)."
}

# --- Run ------------------------------------------------------------------------

if [ "$UPDATE_ONLY" -eq 1 ]; then
  if [ "$METHOD" = "docker" ]; then
    if [ "$DRY_RUN" -eq 0 ]; then
      have docker || die "Docker is missing."
      docker compose version >/dev/null 2>&1 || COMPOSE=(docker-compose)
    fi
    PORT="$(grep -s '^PORT=' "$INSTALL_DIR/.env" | cut -d= -f2 || true)"
    update_docker
  else
    if [ -x "$NODE_PRIVATE_DIR/bin/node" ]; then NODE_BIN="$NODE_PRIVATE_DIR/bin"; fi
    PORT="$(grep -s '^Environment=PORT=' /etc/systemd/system/guiderr.service | cut -d= -f3 || true)"
    update_node_app
    run systemctl restart guiderr
  fi
  wait_for_health
  printf '\n%sGuiderr is updated.%s The administrator sees what is new the first time they sign in.\n\n' "$GREEN$BOLD" "$RESET"
  exit 0
fi

if [ "$METHOD" = "docker" ]; then install_with_docker; else install_with_node; fi
wait_for_health

case "$WEBSERVER" in
  nginx) setup_nginx ;;
  apache) setup_apache ;;
  caddy) setup_caddy ;;
esac

step "Firewall"
if [ "$WEBSERVER" = "none" ]; then open_firewall "$PORT"; else open_firewall 80 443; fi

if [ "$WEBSERVER" = "none" ]; then
  ip="$(hostname -I 2>/dev/null | awk '{print $1}' || true)"
  URL="http://${ip:-<server-ip>}:$PORT"
elif [ "$HTTPS" = "yes" ]; then
  URL="https://$DOMAIN"
else
  URL="http://$DOMAIN"
fi

printf '\n%sGuiderr is installed.%s\n\n' "$GREEN$BOLD" "$RESET"
info "Open ${BOLD}$URL${RESET}, pick a language and sign in with Plex."
info "The first account to sign in becomes the administrator."
echo
info "Files:   $INSTALL_DIR"
if [ "$METHOD" = "docker" ]; then
  info "Log:     docker logs -f Guiderr"
else
  info "Log:     journalctl -u guiderr -f"
fi
info "Update:  run the installer again, or: curl -fsSL $RAW_URL/install.sh | sudo bash -s -- --update"
[ "$HTTPS" = "failed" ] && warn "HTTPS is not set up yet; see the messages above."
echo
