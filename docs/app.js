const t = document.getElementById('themeToggle');
if (t) {
  t.addEventListener('click', () => {
    const c = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', c);
    try { localStorage.setItem('theme', c); } catch (e) {}
  });
}

// 0. High-Level Flow: Docker File -> Image -> Docker Hub <-> Container
const ARCH = [
  { id: 'dockerfile', lbl: '1. Docker File', role: 'Text Recipe / Blueprint', detail: 'Plain-text instructions (<code>FROM</code>, <code>WORKDIR</code>, <code>COPY</code>, <code>RUN</code>, <code>USER</code>, <code>EXPOSE</code>, <code>HEALTHCHECK</code>, <code>CMD</code>) built top-down via <code>docker build -t img:1.0 .</code> into immutable layers.' },
  { id: 'image', lbl: '2. Docker Image', role: 'Stacked Read-Only Layers', detail: 'Immutable layered template built from a Dockerfile. Base layers are cached and shared across containers on disk (<code>docker images</code>, <code>docker rmi</code>, <code>docker commit</code>).' },
  { id: 'hub', lbl: '3. Docker Hub', role: 'Cloud Registry', detail: 'Remote image hub: pull curated bases (<code>python</code>, <code>postgres</code>, <code>redis</code>, <code>nginx</code>), pin tags, and store custom builds (<code>docker login</code>, <code>docker pull</code>, <code>docker push</code>).' },
  { id: 'container', lbl: '4. Docker Container', role: 'Running Isolated Instance', detail: 'Live process launched from an Image + thin writable layer + Linux namespaces/cgroups (<code>docker container run</code>, <code>-p</code>, <code>exec</code>, <code>logs</code>, <code>top</code>, <code>stats</code>, <code>volumes</code>).' },
];
let archId = 'dockerfile';
document.getElementById('archTabs').innerHTML = ARCH.map((a) => `<button type="button" class="seg-btn ${a.id === 'dockerfile' ? 'active' : ''}" data-id="${a.id}">${a.lbl}</button>`).join('');
document.getElementById('archTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { archId = b.dataset.id; renderArch(); }));
function renderArch() {
  document.getElementById('archTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === archId));
  const cur = ARCH.find((a) => a.id === archId);
  const bx = (id, x, title, sub) => {
    const on = id === archId;
    return `<rect x="${x}" y="12" width="175" height="62" rx="8" fill="${on ? 'rgba(56,189,248,0.22)' : 'rgba(148,163,184,0.1)'}" stroke="${on ? 'var(--accent)' : 'rgba(148,163,184,0.35)'}" stroke-width="${on ? 2.2 : 1.2}"/><text x="${x + 87}" y="38" text-anchor="middle" fill="${on ? 'var(--accent)' : 'var(--text)'}" font-size="12.5" font-weight="800">${title}</text><text x="${x + 87}" y="58" text-anchor="middle" fill="var(--muted)" font-size="10.5">${sub}</text>`;
  };
  document.getElementById('archSvg').innerHTML = `<svg viewBox="0 0 860 88" style="width:100%;height:auto;display:block;">${bx('dockerfile', 10, '1. Docker File', 'Recipe')}<line x1="185" y1="43" x2="230" y2="43" stroke="#34d399" stroke-width="2"/><text x="207" y="34" text-anchor="middle" fill="#34d399" font-size="10" font-weight="700">Build</text>${bx('image', 230, '2. Docker Image', 'Read-only layers')}<line x1="405" y1="43" x2="450" y2="43" stroke="#34d399" stroke-width="2"/><text x="427" y="34" text-anchor="middle" fill="#34d399" font-size="10" font-weight="700">Run</text>${bx('container', 450, '4. Container', 'container run -p')}<line x1="625" y1="43" x2="670" y2="43" stroke="#fbbf24" stroke-dasharray="3 2" stroke-width="1.8"/><text x="647" y="34" text-anchor="middle" fill="#fbbf24" font-size="9.5" font-weight="700">Pull/Push</text>${bx('hub', 670, '3. Docker Hub', 'Cloud Registry')}</svg>`;
  document.getElementById('archInfo').innerHTML = `<strong>${cur.lbl} — ${cur.role}</strong><span>${cur.detail}</span>`;
}

// 1A. Dockerfile Structure Inspector
const DF_PARTS = [
  { id: 'parser', lbl: '1. Parser & Base', code: '# syntax=docker/dockerfile:1\nFROM python:3.12-slim\nARG APP_VERSION=1.0.0', note: 'Parser directives set BuildKit rules (# syntax=). FROM picks the parent OS/runtime (multiple FROMs = multi-stage). ARG exists at build-time ONLY (--build-arg).' },
  { id: 'env', lbl: '2. Metadata & WORKDIR/ENV', code: 'LABEL maintainer="dev@example.com"\nENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1\nWORKDIR /app', note: 'WORKDIR creates & enters /app for all subsequent steps. ENV variables persist inside both the build and the final running container.' },
  { id: 'deps', lbl: '3. Cache Deps vs COPY/ADD/RUN', code: 'COPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .', note: 'Copy requirements.txt BEFORE COPY . . so code edits reuse cached pip layers! Prefer COPY over ADD (ADD auto-extracts .tar or fetches URLs).' },
  { id: 'sec', lbl: '4. USER, EXPOSE, VOLUME, HEALTH', code: 'RUN useradd -m appuser\nUSER appuser\nEXPOSE 8000\nVOLUME /app/data\nHEALTHCHECK CMD curl -f http://localhost:8000/health || exit 1', note: 'USER drops root privileges. EXPOSE documents container port (still requires -p 8080:8000 to publish!). VOLUME marks persistent data paths.' },
  { id: 'start', lbl: '5. ENTRYPOINT vs CMD', code: 'ENTRYPOINT ["python"]\nCMD ["app.py"]', note: '<code>ENTRYPOINT</code> locks the primary executable; extra <code>docker run</code> arguments append to it. <code>CMD</code> sets default startup command/args (last <code>CMD</code> wins; overridden by <code>docker run</code>).' },
];
let dfPartId = 'deps';
document.getElementById('dfStructTabs').innerHTML = DF_PARTS.map((p) => `<button type="button" class="seg-btn ${p.id === 'deps' ? 'active' : ''}" data-id="${p.id}">${p.lbl}</button>`).join('');
document.getElementById('dfStructTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { dfPartId = b.dataset.id; renderDfStruct(); }));
function renderDfStruct() {
  document.getElementById('dfStructTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === dfPartId));
  const p = DF_PARTS.find((x) => x.id === dfPartId);
  document.getElementById('dfStructCode').textContent = p.code;
  document.getElementById('dfStructNote').innerHTML = `<strong>${p.lbl}</strong><span>${p.note}</span>`;
}

// 1B. Multi-Stage Layers
let dfMode = 'opt';
const BUILDS = {
  naive: {
    size: '~940 MB (Root user, gcc compiler left inside final image)',
    layers: [
      ['FROM python:3.12 (full Debian + gcc)', '820 MB'],
      ['COPY . . (busts pip cache on EVERY code edit!)', '45 MB'],
      ['RUN pip install -r requirements.txt', '75 MB'],
    ],
  },
  opt: {
    size: '~138 MB (Non-root appuser + .dockerignore + cached deps)',
    layers: [
      ['Stage 1 Builder → pip wheel compile only', 'discarded!'],
      ['FROM python:3.12-slim-bookworm', '122 MB'],
      ['COPY requirements.txt + pip install (cached!)', '14 MB'],
      ['COPY app.py + USER appuser + HEALTHCHECK', '2 MB'],
    ],
  },
};
document.getElementById('dfTabs').innerHTML = [
  { id: 'naive', lbl: 'Dockerfile.naive (940 MB)' },
  { id: 'opt', lbl: 'Dockerfile.optimized (138 MB)' },
].map((x) => `<button type="button" class="seg-btn ${x.id === 'opt' ? 'active' : ''}" data-id="${x.id}">${x.lbl}</button>`).join('');
document.getElementById('dfTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { dfMode = b.dataset.id; renderDf(); }));
function renderDf() {
  document.getElementById('dfTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === dfMode));
  const b = BUILDS[dfMode];
  document.getElementById('layerStack').innerHTML = b.layers.map(([n, sz]) => `<div class="layer"><span>${n}</span><strong>${sz}</strong></div>`).join('');
  document.getElementById('layerMeta').innerHTML = `<strong>Final Image Size:</strong> ${b.size}`;
}

// 2. Docker Compose Architecture SVG + Key Inspector + Startup Simulator
function renderComposeArchSvg() {
  document.getElementById('composeArchSvg').innerHTML = `<svg viewBox="0 0 920 190" style="width:100%;height:auto;display:block;">
    <rect x="10" y="18" width="210" height="154" rx="8" fill="rgba(52,211,153,0.1)" stroke="var(--accent-2)" stroke-width="1.6"/>
    <text x="115" y="40" text-anchor="middle" fill="var(--accent-2)" font-size="12.5" font-weight="800">compose.yaml</text>
    <text x="24" y="64" fill="var(--text)" font-size="10.5">name: my-webapp</text>
    <text x="24" y="84" fill="var(--text)" font-size="10.5">services: web, api, db</text>
    <text x="24" y="104" fill="var(--text)" font-size="10.5">ports: "8080:8000"</text>
    <text x="24" y="124" fill="var(--text)" font-size="10.5">depends_on: service_healthy</text>
    <text x="24" y="144" fill="var(--text)" font-size="10.5">volumes: db_data | networks</text>
    <line x1="220" y1="95" x2="268" y2="95" stroke="var(--accent-2)" stroke-width="2"/>
    <rect x="268" y="45" width="160" height="100" rx="8" fill="rgba(56,189,248,0.12)" stroke="var(--accent)" stroke-width="1.6"/>
    <text x="348" y="74" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="800">Docker Compose CLI</text>
    <text x="348" y="96" text-anchor="middle" fill="var(--muted)" font-size="10">Reads YAML config</text>
    <text x="348" y="114" text-anchor="middle" fill="var(--muted)" font-size="10">Creates networks/vols</text>
    <text x="348" y="132" text-anchor="middle" fill="var(--accent-2)" font-size="10.5" font-weight="700">docker compose up</text>
    <line x1="428" y1="95" x2="476" y2="95" stroke="var(--accent-2)" stroke-width="2"/>
    <rect x="476" y="12" width="434" height="168" rx="10" fill="rgba(148,163,184,0.06)" stroke="rgba(148,163,184,0.4)" stroke-dasharray="4 3"/>
    <text x="693" y="32" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="800">Host Machine · Docker Engine</text>
    <rect x="494" y="44" width="120" height="44" rx="6" fill="rgba(56,189,248,0.15)" stroke="var(--accent)"/><text x="554" y="64" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">web (:8080:80)</text><text x="554" y="79" text-anchor="middle" fill="var(--muted)" font-size="9.5">Container</text>
    <rect x="632" y="44" width="120" height="44" rx="6" fill="rgba(56,189,248,0.15)" stroke="var(--accent)"/><text x="692" y="64" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">api / app</text><text x="692" y="79" text-anchor="middle" fill="var(--muted)" font-size="9.5">Container</text>
    <rect x="770" y="44" width="120" height="44" rx="6" fill="rgba(52,211,153,0.15)" stroke="var(--accent-2)"/><text x="830" y="64" text-anchor="middle" fill="var(--accent-2)" font-size="11" font-weight="700">db (postgres)</text><text x="830" y="79" text-anchor="middle" fill="var(--muted)" font-size="9.5">service_healthy</text>
    <rect x="494" y="100" width="396" height="24" rx="5" fill="rgba(251,191,36,0.14)" stroke="#fbbf24"/><text x="692" y="116" text-anchor="middle" fill="#d97706" font-size="10.5" font-weight="700">Docker Bridge Network (Internal DNS: web ↔ app ↔ db)</text>
    <rect x="494" y="134" width="190" height="34" rx="6" fill="rgba(244,114,182,0.14)" stroke="#f472b6"/><text x="589" y="155" text-anchor="middle" fill="#db2777" font-size="10.5" font-weight="700">Named Volumes (db_data)</text>
    <rect x="700" y="134" width="190" height="34" rx="6" fill="rgba(148,163,184,0.14)" stroke="#94a3b8"/><text x="795" y="155" text-anchor="middle" fill="var(--text)" font-size="10.5" font-weight="700">Images (Hub / Local build)</text>
  </svg>`;
}

const COMP_KEYS = [
  { id: 'top', lbl: 'Top-Level: name, services, volumes, networks, configs/secrets, include', text: '<code>name:</code> prefixes project resources. <code>services:</code> defines containers + internal DNS hostnames (<code>db:5432</code>). <code>volumes:</code> persists DB data. <code>networks:</code> isolates tiers. <code>configs:</code>/<code>secrets:</code> mount non-sensitive configs or tokens securely. <code>include:</code> splits large multi-file Compose stacks.' },
  { id: 'img', lbl: 'Service: image vs build & ports', text: '<code>image: postgres:17-alpine</code> pulls a pre-built registry image, whereas <code>build: { context: ., dockerfile: Dockerfile }</code> compiles local source. <code>ports: ["8080:8000"]</code> maps HOST:CONTAINER ports.' },
  { id: 'envvol', lbl: 'Service: environment / env_file & volumes', text: '<code>environment:</code> sets inline vars and <code>env_file: [".env"]</code> loads local env files cleanly. Named volumes (<code>db_data:/var/lib/postgresql/data</code>) persist DB data; bind mounts (<code>./src:/app</code>) hot-reload live code.' },
  { id: 'dep', lbl: 'Service: depends_on + healthcheck & restart', text: 'Plain <code>depends_on</code> only waits for container start—pair <code>condition: service_healthy</code> with <code>healthcheck</code> (<code>pg_isready</code>) so <code>web</code> waits until DB accepts connections! <code>restart:</code> sets <code>no | always | on-failure | unless-stopped</code>.' },
];
let cKeyId = 'top';
document.getElementById('compKeyTabs').innerHTML = COMP_KEYS.map((k) => `<button type="button" class="seg-btn ${k.id === 'top' ? 'active' : ''}" data-id="${k.id}">${k.lbl.split(':')[1]}</button>`).join('');
document.getElementById('compKeyTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { cKeyId = b.dataset.id; renderCompKey(); }));
function renderCompKey() {
  document.getElementById('compKeyTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === cKeyId));
  const cur = COMP_KEYS.find((k) => k.id === cKeyId);
  document.getElementById('compKeyNote').innerHTML = `<strong>${cur.lbl}</strong><span>${cur.text}</span>`;
}

let compStage = 0, compTimer = null;
function renderComp() {
  const states = [
    ['stopped', 'stopped', 'stopped'],
    ['starting...', 'starting...', 'waiting (depends_on: service_healthy)'],
    ['healthy (pg_isready)', 'healthy (redis-cli ping)', 'running (:8080:8000 /health 200 OK)'],
  ][compStage];
  const svcs = [
    { name: 'postgres:16', st: states[0], ok: compStage === 2 },
    { name: 'redis:7', st: states[1], ok: compStage === 2 },
    { name: 'web / api (Python)', st: states[2], ok: compStage === 2 },
  ];
  document.getElementById('composeBox').innerHTML = svcs.map((s) => `<div class="svc ${s.ok ? 'ok' : ''}"><strong>${s.name}</strong><span>${s.st}</span></div>`).join('');
  document.getElementById('compMeta').textContent = compStage === 2 ? 'Bridge network active · Named volume db_data mounted · API serving cleanly.' : 'Click docker compose up to sequence healthchecks.';
}
document.getElementById('btnCompUp').addEventListener('click', () => {
  if (compTimer) clearTimeout(compTimer);
  compStage = 1; renderComp();
  compTimer = setTimeout(() => { compStage = 2; renderComp(); }, 700);
});
document.getElementById('btnCompReset').addEventListener('click', () => { if (compTimer) clearTimeout(compTimer); compStage = 0; renderComp(); });

// 3. Complete Essential Commands & Dockerfile Instructions Reference
const DOCKER_CMDS = [
  { fam: 'Dockerfile', cmd: 'FROM / ARG / LABEL / ENV / WORKDIR', use: 'Parent base image, --build-arg build vars, persistent ENV & working dir' },
  { fam: 'Dockerfile', cmd: 'COPY vs ADD / RUN', use: 'COPY local context files (preferred) vs ADD (.tar/URL); RUN build commands' },
  { fam: 'Dockerfile', cmd: 'USER / EXPOSE / VOLUME / HEALTHCHECK', use: 'Drop root privileges, document port, declare volume & runtime probe' },
  { fam: 'Dockerfile', cmd: 'ENTRYPOINT ["bin"] vs CMD ["arg"]', use: 'ENTRYPOINT fixes primary executable; CMD sets overridable defaults' },
  { fam: 'Build', cmd: 'docker build -t image_name:tag .', use: 'Build Docker image from Dockerfile in current directory (.)' },
  { fam: 'Build', cmd: 'docker login && docker push user/api:1.0', use: 'Authenticate with Docker Hub and upload custom image' },
  { fam: 'Build', cmd: 'docker pull python:3.12-slim', use: 'Pull image from Docker Hub registry (pinned tag or latest)' },
  { fam: 'Build', cmd: 'docker images / docker rmi <img_id>', use: 'List downloaded images or delete unused images to free disk space' },
  { fam: 'Build', cmd: 'docker commit <container> new_img:tag', use: 'Snapshot live container edits into a new local image' },
  { fam: 'Containers', cmd: 'docker container run --name api -d -p 8080:8000 img', use: 'Create + start detached container mapped host:container port' },
  { fam: 'Containers', cmd: 'docker ps [-a] [-l] [-q]', use: 'List containers (-a all, -l latest, -q IDs only)' },
  { fam: 'Containers', cmd: 'docker container stop c1 c2 / start c1 / restart c1', use: 'Stop one or multiple containers, resume stopped, or restart' },
  { fam: 'Containers', cmd: 'docker kill <c> && docker rm -f -v -l <c>', use: 'Force stop (SIGKILL) and remove stopped container/volumes/links' },
  { fam: 'Debug', cmd: 'docker exec -it -e DEBUG=1 api sh', use: 'Run new command (-d bg, -i STDIN, -e env) inside running container' },
  { fam: 'Debug', cmd: 'docker logs -f <container_id>', use: 'View or continuously follow (-f) container logs' },
  { fam: 'Debug', cmd: 'docker inspect <c> && docker container top <c>', use: 'Inspect full JSON metadata or live processes inside container' },
  { fam: 'Debug', cmd: 'docker stats [container]', use: 'Real-time CPU %, RAM, network & disk I/O per container' },
  { fam: 'Debug', cmd: 'docker cp c:/path /host && docker cp /host c:/path', use: 'Copy files/dirs container ↔ host without rebuilding image' },
  { fam: 'Compose', cmd: 'docker compose up -d --build && docker compose down -v', use: 'Build/start stack or tear down (-v deletes named volumes!)' },
  { fam: 'Compose', cmd: 'docker compose ps && docker compose logs -f web', use: 'Verify healthy stack status and stream service logs' },
  { fam: 'Compose', cmd: 'docker compose exec db psql -U user && config', use: 'Run interactive DB shell or validate merged compose.yaml' },
  { fam: 'Storage/Net', cmd: 'docker volume ls / create <vol> / inspect <vol>', use: 'Persist database files safely outside ephemeral container FS' },
  { fam: 'Storage/Net', cmd: 'docker system prune', use: 'Remove stopped containers, build cache, unused networks & dangling images' },
];
let dFam = 'All';
document.getElementById('dockTabs').innerHTML = ['All', 'Dockerfile', 'Build', 'Containers', 'Debug', 'Compose', 'Storage/Net'].map((f) => `<button type="button" class="seg-btn ${f === 'All' ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
document.getElementById('dockTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { dFam = b.dataset.f; renderDockCmds(); }));
document.getElementById('dockSearch').addEventListener('input', renderDockCmds);
function renderDockCmds() {
  document.getElementById('dockTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.f === dFam));
  const q = document.getElementById('dockSearch').value.trim().toLowerCase();
  const list = DOCKER_CMDS.filter((c) => (dFam === 'All' || c.fam === dFam) && (!q || c.cmd.toLowerCase().includes(q) || c.use.toLowerCase().includes(q)));
  document.getElementById('dockGrid').innerHTML = list.map((c) => `<div class="card"><strong>${c.fam}</strong><code>${c.cmd}</code><span>${c.use}</span></div>`).join('');
}

const REPO = 'https://github.com/amirthaganeshp/docker-fundamentals-lab/tree/main';
const MODS = [
  ['00_docker_commands_basics', '3 segmented .md guides (Dockerfile structure, Image/Hub, 25+ object CLI commands)'],
  ['01_single_container_app', '.md guide + minimal HTTP service, non-root USER, HEALTHCHECK'],
  ['02_multistage_and_optimization', '.md guide + Dockerfile.naive vs Dockerfile.optimized + cache layers'],
  ['03_compose_app_stack', '.md guide + full compose.yaml architecture, top/service keys & service_healthy'],
  ['04_dockerfile_lint_and_audit', '.md guide + docker_audit.py static policy & hadolint checks'],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d]) => `<a class="card" href="${REPO}/${m}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

renderArch();
renderDfStruct();
renderDf();
renderComposeArchSvg();
renderCompKey();
renderComp();
renderDockCmds();
