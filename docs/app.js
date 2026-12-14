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

const RULES = [
  ['docker build -t api:v1 .', 'Build container image tagged locally'],
  ['docker run -d -p 8000:8000 api:v1', 'Run detached container forwarding host port'],
  ['docker logs -f api && docker exec -it api sh', 'Stream stdout logs & inspect live container shell'],
  ['Pinned Image Tags + Non-Root USER', 'Enforced statically in 04_dockerfile_lint_and_audit/docker_audit.py'],
];
document.getElementById('dockGrid').innerHTML = RULES.map(([c, d]) => `<div class="card"><code>${c}</code><span>${d}</span></div>`).join('');

renderDf();
renderComp();
