// ===== Shared data + rendering helpers =====

const SHOWS = {
  tdbs: { accentVar: "--brass" },
  tdbb: { accentVar: "--sage" },
  tdbw: { accentVar: "--rust" },
};

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

async function loadShowData(showId) {
  const res = await fetch(`data/${showId}.json`);
  if (!res.ok) throw new Error(`Could not load data for ${showId}`);
  return res.json();
}

function stampHTML(dateStr) {
  const [y, m, d] = dateStr.split("-");
  const mon = MONTHS[parseInt(m, 10) - 1];
  return `
    <div class="stamp" aria-hidden="true">
      <span class="day">${d}</span>
      <span class="mon">${mon}</span>
      <span class="yr">${y}</span>
    </div>
  `;
}

function toneBadgeHTML(tone) {
  if (!tone) return "";
  return `<span class="tone-badge ${tone}">${tone}</span>`;
}

function episodeCardHTML(ep, showId) {
  return `
    <article class="episode" style="--accent: var(${SHOWS[showId].accentVar})">
      ${stampHTML(ep.date)}
      <div class="episode-body">
        <h3>${ep.title}</h3>
        <p class="teaser">${ep.teaser}</p>
        <div class="episode-meta">
          <span>${ep.duration || ""}</span>
          ${toneBadgeHTML(ep.tone)}
        </div>
        <div class="player-row">
          <audio controls preload="none" src="${ep.audio}"></audio>
        </div>
      </div>
    </article>
  `;
}

function formatDateline() {
  const d = new Date();
  return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}
