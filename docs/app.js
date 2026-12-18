const t=document.getElementById('themeToggle');if(t)t.addEventListener('click',()=>{const c=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';document.documentElement.setAttribute('data-theme',c);try{localStorage.setItem('theme',c);}catch(e){}});

const ARCH = [
  { id: 'dockerfile', lbl: '1. Dockerfile', role: 'Text Recipe / Blueprint', detail: 'Plain-text instructions (FROM, WORKDIR, COPY, RUN, USER, EXPOSE, HEALTHCHECK, CMD) assembled top-to-bottom via `docker build -t img:1.0 .` into immutable layers.' },
  { id: 'image', lbl: '2. Docker Image', role: 'Read-Only Layered Template', detail: 'Immutable stacked filesystem built from a Dockerfile. Base layers are cached and shared across containers on disk (`docker images`, `docker rmi`, `docker commit`).' },
  { id: 'hub', lbl: '3. Docker Hub', role: 'Cloud Image Registry', detail: 'GitHub for container images: host official bases (python, postgres, redis), pin version tags, and store custom builds (`docker login`, `docker pull`, `docker push`).' },
  { id: 'container', lbl: '4. Container', role: 'Live Isolated Instance', detail: 'Running process launched from an Image + thin writable top layer + Linux namespaces/cgroups (`docker container run`, `exec`, `logs`, `top`, `stats`, `-p`, `volumes`).' },
];
let archId = 'dockerfile';
document.getElementById('archTabs').innerHTML = ARCH.map((a) => `<button type="button" class="seg-btn ${a.id==='dockerfile'?'active':''}" data-id="${a.id}">${a.lbl}</button>`).join('');
document.getElementById('archTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { archId = b.dataset.id; renderArch(); }));
function renderArch() {
  document.getElementById('archTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === archId));
  const cur = ARCH.find((a) => a.id === archId);
  const bx = (id, x, title, sub) => {
    const on = id === archId;
    return `<rect x="${x}" y="12" width="175" height="62" rx="8" fill="${on ? 'rgba(56,189,248,0.22)' : 'rgba(148,163,184,0.1)'}" stroke="${on ? '#38bdf8' : 'rgba(148,163,184,0.35)'}" stroke-width="${on ? 2.2 : 1.2}"/><text x="${x + 87}" y="38" text-anchor="middle" fill="${on ? '#38bdf8' : '#e2e8f0'}" font-size="12.5" font-weight="800">${title}</text><text x="${x + 87}" y="58" text-anchor="middle" fill="#94a3b8" font-size="10.5">${sub}</text>`;
  };
  document.getElementById('archSvg').innerHTML = `<svg viewBox="0 0 860 88" style="width:100%;height:auto;display:block;">${bx('dockerfile', 10, '1. Dockerfile', 'docker build')}<line x1="185" y1="43" x2="230" y2="43" stroke="#34d399" stroke-width="2"/>${bx('image', 230, '2. Docker Image', 'Read-only layers')}<line x1="405" y1="43" x2="450" y2="43" stroke="#34d399" stroke-width="2"/>${bx('hub', 450, '3. Docker Hub', 'pull / push / login')}<line x1="625" y1="43" x2="670" y2="43" stroke="#34d399" stroke-width="2"/>${bx('container', 670, '4. Container', 'container run -p')}</svg>`;
  document.getElementById('archInfo').innerHTML = `<strong>${cur.lbl} — ${cur.role}</strong><span>${cur.detail}</span>`;
}

let dfMode = 'opt';
const BUILDS = {
  naive: {
    size: '~940 MB (Root user, gcc left in image)',
    layers: [
      ['FROM python:3.12 (full Debian + gcc)', '820 MB'],
      ['COPY . . (busts cache on every edit!)', '45 MB'],
      ['RUN pip install -r requirements.txt', '75 MB'],
    ],
  },
  opt: {
    size: '~138 MB (Non-root appuser + .dockerignore)',
    layers: [
      ['Stage 1 Builder → pip wheel compile only', 'discarded!'],
      ['FROM python:3.12-slim-bookworm', '122 MB'],
      ['COPY --from=builder /wheels → pip install --no-index', '14 MB'],
      ['COPY app.py + USER appuser + HEALTHCHECK', '2 MB'],
    ],
  },
};
document.getElementById('dfTabs').innerHTML = [
  { id: 'naive', lbl: 'Dockerfile.naive (940 MB)' },
  { id: 'opt', lbl: 'Dockerfile.optimized (138 MB)' },
].map((x) => `<button type="button" class="seg-btn ${x.id==='opt'?'active':''}" data-id="${x.id}">${x.lbl}</button>`).join('');
document.getElementById('dfTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { dfMode = b.dataset.id; renderDf(); }));

function renderDf() {
  document.getElementById('dfTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === dfMode));
  const b = BUILDS[dfMode];
  document.getElementById('layerStack').innerHTML = b.layers.map(([n, sz]) => `<div class="layer"><span>${n}</span><strong>${sz}</strong></div>`).join('');
  document.getElementById('layerMeta').innerHTML = `<strong>Final Image Size:</strong> ${b.size}`;
}

let compStage = 0;
let compTimer = null;
function renderComp() {
  const states = [
    ['stopped', 'stopped', 'stopped'],
    ['starting...', 'starting...', 'waiting (depends_on: service_healthy)'],
    ['healthy (pg_isready)', 'healthy (redis-cli ping)', 'running (:8000 /healthz 200 OK)'],
  ][compStage];
  const svcs = [
    { name: 'postgres:16', st: states[0], ok: compStage === 2 },
    { name: 'redis:7', st: states[1], ok: compStage === 2 },
    { name: 'api (Python)', st: states[2], ok: compStage === 2 },
  ];
  document.getElementById('composeBox').innerHTML = svcs.map((s) => `<div class="svc ${s.ok ? 'ok' : ''}"><strong>${s.name}</strong><span>${s.st}</span></div>`).join('');
  document.getElementById('compMeta').textContent = compStage === 2 ? 'Bridge network active · Postgres pgdata volume mounted · API serving on :8000.' : 'Click docker compose up to sequence healthchecks.';
}
document.getElementById('btnCompUp').addEventListener('click', () => {
  if (compTimer) clearTimeout(compTimer);
  compStage = 1; renderComp();
  compTimer = setTimeout(() => { compStage = 2; renderComp(); }, 700);
});
document.getElementById('btnCompReset').addEventListener('click', () => { if (compTimer) clearTimeout(compTimer); compStage = 0; renderComp(); });

const DOCKER_CMDS = [
  { fam: 'Build', cmd: 'docker build -t image_name:tag .', use: 'Build Docker image from Dockerfile in current dir (.)' },
  { fam: 'Build', cmd: 'docker login && docker push user/api:1.0', use: 'Authenticate with Docker Hub and upload custom image' },
  { fam: 'Build', cmd: 'docker pull python:3.12-slim', use: 'Pull image from Docker Hub registry (pinned tag or latest)' },
  { fam: 'Build', cmd: 'docker images / docker rmi <img_id>', use: 'List downloaded images or delete unused images cleanly' },
  { fam: 'Build', cmd: 'docker commit <container> new_img:tag', use: 'Snapshot live container updates into a new local image' },
  { fam: 'Containers', cmd: 'docker container run --name api -d -p 8080:8000 img', use: 'Create + start detached container mapped host:container port' },
  { fam: 'Containers', cmd: 'docker ps [-a] [-l] [-q]', use: 'List containers (-a all, -l latest, -q IDs only)' },
  { fam: 'Containers', cmd: 'docker container stop c1 c2 / start c1 / restart c1', use: 'Stop one or multiple containers, resume stopped, or restart' },
  { fam: 'Containers', cmd: 'docker kill <c> && docker rm -f -v -l <c>', use: 'Force stop (SIGKILL) and remove container/volumes/links' },
  { fam: 'Debug', cmd: 'docker exec -it -e DEBUG=1 api sh', use: 'Run new command (-d bg, -i STDIN, -e env) inside running container' },
  { fam: 'Debug', cmd: 'docker logs -f <container_id>', use: 'View or follow (-f) container stdout/stderr logs' },
  { fam: 'Debug', cmd: 'docker inspect <c> && docker container top <c>', use: 'Inspect full JSON metadata or live processes inside container' },
  { fam: 'Debug', cmd: 'docker stats [container]', use: 'Real-time CPU, memory, network & disk I/O per container' },
  { fam: 'Debug', cmd: 'docker cp c:/path /host && docker cp /host c:/path', use: 'Copy files/dirs container ↔ host without rebuilding' },
  { fam: 'Compose', cmd: 'docker compose up -d --build && docker compose down -v', use: 'Build/start or tear down multi-container stack' },
  { fam: 'Compose', cmd: 'docker compose ps && docker compose logs -f api', use: 'Check Compose service health and tail logs' },
  { fam: 'Storage/Net', cmd: 'docker volume ls / create <vol> / inspect <vol>', use: 'Store persistent database data outside ephemeral container FS' },
  { fam: 'Storage/Net', cmd: 'docker network ls && docker network inspect bridge', use: 'Inspect DNS-enabled container virtual networks' },
  { fam: 'Storage/Net', cmd: 'docker system prune', use: 'Remove stopped containers, build cache, unused nets & dangling images' },
];
let dFam = 'All';
document.getElementById('dockTabs').innerHTML = ['All', 'Build', 'Containers', 'Debug', 'Compose', 'Storage/Net'].map((f) => `<button type="button" class="seg-btn ${f==='All'?'active':''}" data-f="${f}">${f}</button>`).join('');
document.getElementById('dockTabs').querySelectorAll('.seg-btn').forEach((b) => b.addEventListener('click', () => { dFam = b.dataset.f; renderArch();
renderDockCmds(); }));
document.getElementById('dockSearch').addEventListener('input', renderDockCmds);
function renderDockCmds() {
  document.getElementById('dockTabs').querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.f === dFam));
  const q = document.getElementById('dockSearch').value.trim().toLowerCase();
  const list = DOCKER_CMDS.filter((c) => (dFam === 'All' || c.fam === dFam) && (!q || c.cmd.toLowerCase().includes(q) || c.use.toLowerCase().includes(q)));
  document.getElementById('dockGrid').innerHTML = list.map((c) => `<div class="card"><strong>${c.fam}</strong><code>${c.cmd}</code><span>${c.use}</span></div>`).join('');
}

const REPO = 'https://github.com/amirthaganeshp/docker-fundamentals-lab/tree/main';
const MODS = [
  ['00_docker_commands_basics', '3 segmented .md guides (Dockerfile/Image/Hub + 25+ object commands) & template'],
  ['01_single_container_app', 'Minimal HTTP service, non-root USER, HEALTHCHECK'],
  ['02_multistage_and_optimization', 'Dockerfile.naive vs Dockerfile.optimized + cache layers'],
  ['03_compose_app_stack', 'compose.yaml (API + Postgres 16 + Redis 7 service_healthy)'],
  ['04_dockerfile_lint_and_audit', 'docker_audit.py static policy & hadolint compliance checks'],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d]) => `<a class="card" href="${REPO}/${m}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

renderArch();
renderDockCmds();
renderDf();
renderComp();
