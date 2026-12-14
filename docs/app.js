const t=document.getElementById('themeToggle');if(t)t.addEventListener('click',()=>{const c=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';document.documentElement.setAttribute('data-theme',c);try{localStorage.setItem('theme',c);}catch(e){}});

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
  { fam: 'Build', cmd: 'docker build -t web-api:1.0.0 .', use: 'Build an image from Dockerfile in current directory' },
  { fam: 'Build', cmd: 'docker build --no-cache -f Dockerfile.optimized .', use: 'Rebuild cleanly targeting multi-stage Dockerfile' },
  { fam: 'Build', cmd: 'docker images / docker history web-api:1.0.0', use: 'List local images & inspect layer-by-layer sizes' },
  { fam: 'Build', cmd: 'docker tag web-api:1.0.0 ghcr.io/org/api:1.0', use: 'Re-tag local image for registry push' },
  { fam: 'Build', cmd: 'docker pull python:3.12-slim && docker push ...', use: 'Pull pinned base image or push built image to registry' },
  { fam: 'Containers', cmd: 'docker run -d --name api -p 8080:8080 web-api:1.0.0', use: 'Start detached container mapping host:container port' },
  { fam: 'Containers', cmd: 'docker run --rm -it -v $(pwd):/app alpine sh', use: 'Ephemeral interactive shell mounting local folder' },
  { fam: 'Containers', cmd: 'docker ps / docker ps -a', use: 'List running (-a includes stopped) containers' },
  { fam: 'Containers', cmd: 'docker stop api / docker start api / docker restart api', use: 'Gracefully stop (SIGTERM), start, or restart container' },
  { fam: 'Containers', cmd: 'docker rm -f api && docker rmi web-api:1.0.0', use: 'Remove stopped/running containers or unused images' },
  { fam: 'Debug', cmd: 'docker logs -f --tail 100 api', use: 'Stream live container stdout/stderr logs' },
  { fam: 'Debug', cmd: 'docker exec -it api sh', use: 'Open interactive shell inside running container' },
  { fam: 'Debug', cmd: 'docker inspect --format "{{.State.Health.Status}}" api', use: 'Inspect JSON metadata, IP address & health status' },
  { fam: 'Debug', cmd: 'docker stats --no-stream', use: 'Live CPU %, RAM, and Network/Block I/O per container' },
  { fam: 'Debug', cmd: 'docker cp api:/app/out.log ./out.log', use: 'Copy files between container and host filesystem' },
  { fam: 'Compose', cmd: 'docker compose up -d --build', use: 'Build & start multi-container stack in background' },
  { fam: 'Compose', cmd: 'docker compose down -v', use: 'Stop stack & remove containers, networks (-v removes volumes!)' },
  { fam: 'Compose', cmd: 'docker compose ps && docker compose logs -f api', use: 'Check Compose service states and tail API logs' },
  { fam: 'Compose', cmd: 'docker compose exec postgres psql -U app', use: 'Run interactive command inside a Compose service' },
  { fam: 'Storage/Net', cmd: 'docker volume ls && docker volume create pgdata', use: 'Persist database state outside container lifecycles' },
  { fam: 'Storage/Net', cmd: 'docker network ls && docker network inspect bridge', use: 'Inspect DNS-enabled container virtual networks' },
  { fam: 'Storage/Net', cmd: 'docker system prune -af --volumes', use: 'Reclaim disk space by removing unused containers/images/cache' },
];
let dFam = 'All';
document.getElementById('dockTabs').innerHTML = ['All', 'Build', 'Containers', 'Debug', 'Compose', 'Storage/Net'].map((f) => `<button type="button" class="seg-btn ${f==='All'?'active':''}" data-f="${f}">${f}</button>`).join('');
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
  ['00_docker_commands_basics', 'Docker anatomy, core commands & Dockerfile.template'],
  ['01_single_container_app', 'Minimal HTTP service, non-root USER, HEALTHCHECK'],
  ['02_multistage_and_optimization', 'Dockerfile.naive vs Dockerfile.optimized + cache layers'],
  ['03_compose_app_stack', 'compose.yaml (API + Postgres 16 + Redis 7 service_healthy)'],
  ['04_dockerfile_lint_and_audit', 'docker_audit.py static policy & hadolint compliance checks'],
];
document.getElementById('modGrid').innerHTML = MODS.map(([m, d]) => `<a class="card" href="${REPO}/${m}" target="_blank" rel="noopener"><strong>${m} ↗</strong><span>${d}</span></a>`).join('');

renderDockCmds();
renderDf();
renderComp();
