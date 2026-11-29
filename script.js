'use strict';

// Reines JavaScript: keine Installation und kein API-Schlüssel im Quellcode.
const COINS = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', description: 'Die erste Kryptowährung', website: 'https://bitcoin.org', price: 65000, change: 2.34, low: 63210, high: 65780, volume: 28400000000, cap: 1280000000000, supply: 19700000, color: '#f7931a' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', description: 'Das Netzwerk für Smart Contracts', website: 'https://ethereum.org', price: 3200, change: 1.87, low: 3092, high: 3254, volume: 14200000000, cap: 385000000000, supply: 120300000, color: '#7885cb' },
  { id: 'solana', name: 'Solana', symbol: 'SOL', description: 'Schnelle Transaktionen, neue Möglichkeiten', website: 'https://solana.com', price: 150, change: -0.82, low: 146.2, high: 154.8, volume: 2300000000, cap: 69000000000, supply: 460000000, color: '#7955dd' }
];
const $ = (id) => document.getElementById(id);
const state = { selected: 'bitcoin', currency: 'eur', days: 1, market: null, updated: null, favorites: new Set(), savedOnly: false, request: 0, charts: new Map(), loading: false };
try {
  const saved = JSON.parse(localStorage.getItem('trading-favorites') || '[]');
  if (Array.isArray(saved)) state.favorites = new Set(saved.filter(id => COINS.some(c => c.id === id)));
} catch { /* Die Website funktioniert auch ohne lokalen Speicher. */ }

function money(value, compact = false) {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: state.currency.toUpperCase(), ...(compact ? { notation: 'compact', maximumFractionDigits: 2 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }).format(value);
}
function percent(value) {
  return Number.isFinite(value) ? `${value >= 0 ? '+' : ''}${new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)} %` : '—';
}
function currentCoin() { return COINS.find(c => c.id === state.selected); }
function values(coin) {
  const live = state.market?.find(c => c.id === coin.id);
  if (live) return { price: live.current_price, change: live.price_change_percentage_24h, low: live.low_24h, high: live.high_24h, cap: live.market_cap, volume: live.total_volume, supply: live.circulating_supply, spark: live.sparkline_in_7d?.price || [] };
  // Fester Beispiel-Wechselkurs ausschließlich für den sichtbar markierten Demo-Modus.
  const rate = state.currency === 'usd' ? 1.08 : 1;
  return { ...coin, price: coin.price * rate, low: coin.low * rate, high: coin.high * rate, volume: coin.volume * rate, cap: coin.cap * rate, spark: demoPrices(coin, 7).map(p => p[1]) };
}
function demoPrices(coin, days) {
  const end = Date.UTC(2026, 0, 15, 12);
  const n = 85;
  const index = COINS.indexOf(coin);
  const rate = state.currency === 'usd' ? 1.08 : 1;
  const trend = coin.change / 100 * Math.sqrt(days);
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const noise = (Math.sin(t * 42 + index * 2) * .004 + Math.sin(t * 113) * .002 + Math.sin(t * 17 + index) * .008) * Math.sin(t * Math.PI);
    return [end - (1 - t) * days * 86400000, coin.price * rate * (1 - trend * (1 - t) + noise * Math.sqrt(days))];
  });
}
function svgPath(points, width, height, padding = 2) {
  const min = Math.min(...points), max = Math.max(...points);
  const span = max - min || Math.max(Math.abs(max) * .01, 1);
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${(padding + i / Math.max(points.length - 1, 1) * (width - 2 * padding)).toFixed(2)},${(height - padding - (p - min) / span * (height - 2 * padding)).toFixed(2)}`).join(' ');
}
function sparkline(coin, className = 'sparkline') {
  const data = values(coin);
  const points = data.spark.filter(Number.isFinite);
  if (points.length < 2) return '<span class="small-muted">—</span>';
  const color = data.change >= 0 ? '#37a88d' : '#d77c8c';
  return `<svg class="${className}" viewBox="0 0 100 38" role="img" aria-label="${coin.name}: ${state.market ? 'Kursverlauf' : 'Beispielverlauf'} über 7 Tage"><path d="${svgPath(points, 100, 38, 3)}" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function renderCards() {
  $('coin-cards').innerHTML = COINS.map(coin => {
    const data = values(coin), selected = state.selected === coin.id;
    return `<button class="coin-card ${selected ? 'selected' : ''}" data-coin="${coin.id}" aria-pressed="${selected}" aria-label="${coin.name} auswählen"><div class="coin-identity"><img src="bilder/${coin.id}.svg" alt="${coin.name}-Logo" width="34" height="34"><span><strong>${coin.name}</strong><small>${coin.symbol}</small></span></div><div class="card-values"><div><div class="card-price">${money(data.price)}</div><div class="card-bottom"><span class="change ${data.change >= 0 ? 'positive' : 'negative'}">${percent(data.change)}</span><span>24 Std.</span></div></div>${sparkline(coin)}</div></button>`;
  }).join('');
}
function renderTable() {
  const query = $('search').value.toLocaleLowerCase('de').trim();
  let coins = COINS.filter(c => `${c.name} ${c.symbol}`.toLocaleLowerCase('de').includes(query) && (!state.savedOnly || state.favorites.has(c.id)));
  if ($('sort').value === 'price') coins.sort((a, b) => values(b).price - values(a).price);
  if ($('sort').value === 'change') coins.sort((a, b) => (values(b).change ?? -Infinity) - (values(a).change ?? -Infinity));
  $('market-rows').innerHTML = coins.map(coin => {
    const data = values(coin), saved = state.favorites.has(coin.id);
    return `<tr><td><button class="table-star" data-favorite="${coin.id}" aria-pressed="${saved}" aria-label="${coin.name} ${saved ? 'aus Merkliste entfernen' : 'zur Merkliste hinzufügen'}">${saved ? '★' : '☆'}</button></td><td><button class="table-coin" data-coin="${coin.id}"><img src="bilder/${coin.id}.svg" alt="${coin.name}-Logo" width="28" height="28"><span><strong>${coin.name}</strong><small>${coin.symbol}</small></span></button></td><td class="number">${money(data.price)}</td><td class="number change ${data.change >= 0 ? 'positive' : 'negative'}">${percent(data.change)}</td><td class="number">${money(data.cap, true)}</td><td>${sparkline(coin, 'table-spark')}</td><td><button class="row-arrow" data-coin="${coin.id}" aria-label="${coin.name}-Chart öffnen">↗</button></td></tr>`;
  }).join('');
  $('empty-state').hidden = coins.length > 0;
}
function renderConverter() {
  const amount = $('amount').valueAsNumber;
  const result = amount * values(currentCoin()).price;
  $('converted').textContent = Number.isFinite(amount) && amount >= 0 && Number.isFinite(result) ? money(result) : 'Betrag prüfen';
  $('converter-symbol').textContent = currentCoin().symbol;
  $('converter-note').textContent = state.market ? 'Berechnet mit dem zuletzt geladenen Kurs' : 'Berechnet mit dem Beispielkurs';
}
function renderDetails() {
  const coin = currentCoin(), data = values(coin), saved = state.favorites.has(coin.id);
  $('selected-logo').src = `bilder/${coin.id}.svg`;
  $('selected-logo').alt = `${coin.name}-Logo`;
  $('chart-title').innerHTML = `${coin.name} <span>${coin.symbol}</span>`;
  $('coin-description').textContent = coin.description;
  $('selected-price').textContent = money(data.price);
  $('selected-change').textContent = percent(data.change);
  $('selected-change').className = `change ${data.change >= 0 ? 'positive' : 'negative'}`;
  $('favorite').textContent = saved ? '★' : '☆';
  $('favorite').setAttribute('aria-pressed', String(saved));
  $('favorite').setAttribute('aria-label', `${coin.name} ${saved ? 'aus Merkliste entfernen' : 'zur Merkliste hinzufügen'}`);
  $('stat-low').textContent = money(data.low);
  $('stat-high').textContent = money(data.high);
  $('stat-volume').textContent = money(data.volume, true);
  $('stat-cap').textContent = money(data.cap, true);
  $('stat-supply').textContent = Number.isFinite(data.supply) ? new Intl.NumberFormat('de-DE', { notation: 'compact', maximumFractionDigits: 2 }).format(data.supply) : '—';
  $('stat-symbol').textContent = coin.symbol;
  $('stat-network').textContent = coin.name;
  $('coin-link').href = coin.website;
  $('chart-currency').textContent = state.currency.toUpperCase();
  renderConverter();
}
function drawChart(prices, isLive) {
  const coin = currentCoin();
  const width = 700, height = 225, right = 76, bottom = 28;
  const plotWidth = width - right, plotHeight = height - bottom;
  const amounts = prices.map(p => p[1]);
  const min = Math.min(...amounts), max = Math.max(...amounts);
  const margin = Math.max((max - min) * .2, Math.abs(max) * .001, .01);
  const low = min - margin, high = max + margin;
  const first = prices[0][0], last = prices.at(-1)[0];
  const x = (t) => 4 + (t - first) / Math.max(last - first, 1) * (plotWidth - 12);
  const y = (v) => 8 + (1 - (v - low) / (high - low)) * (plotHeight - 20);
  const path = prices.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(2)},${y(p[1]).toFixed(2)}`).join(' ');
  const area = `${path} L${x(last)},${plotHeight} L${x(first)},${plotHeight} Z`;
  const timeFormat = new Intl.DateTimeFormat('de-DE', state.days === 1 ? { hour: '2-digit', minute: '2-digit' } : { day: '2-digit', month: 'short' });
  let grid = '', labels = '';
  for (let i = 0; i < 5; i++) {
    const value = low + (high - low) * i / 4, py = y(value);
    grid += `<line x1="0" x2="${plotWidth}" y1="${py}" y2="${py}" stroke="#eef1f6" stroke-dasharray="3 5"/><text x="${plotWidth + 14}" y="${py + 3}">${new Intl.NumberFormat('de-DE', { maximumFractionDigits: coin.id === 'solana' ? 1 : 0 }).format(value)}</text>`;
    const timestamp = first + (last - first) * i / 4;
    labels += `<text x="${x(timestamp)}" y="${height - 5}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}">${timeFormat.format(timestamp)}</text>`;
  }
  const color = '#4976ee';
  $('chart').innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-labelledby="plot-title plot-description"><title id="plot-title">${coin.name} · ${state.days === 1 ? '24 Stunden' : `${state.days} Tage`} · ${isLive ? 'Marktdaten' : 'Beispieldaten'}</title><desc id="plot-description">Kurs von ${money(amounts[0])} bis ${money(amounts.at(-1))}. ${isLive ? 'Quelle: CoinGecko.' : 'Illustrativer Verlauf, keine historischen Marktkurse.'}</desc><defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".17"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#chart-fill)"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><circle cx="${x(last)}" cy="${y(amounts.at(-1))}" r="4" fill="${color}" stroke="white" stroke-width="2"/>${labels}</svg>`;
  $('chart-source').textContent = isLive ? 'CoinGecko · Marktdaten' : 'Beispielchart';
  $('chart-note').textContent = isLive ? `Historische Marktdaten von CoinGecko · ${state.currency.toUpperCase()}` : 'Illustrativer Verlauf mit Beispieldaten · Stand und Verlauf sind frei gewählt.';
}
async function fetchJSON(path) {
  const response = await fetch(`https://api.coingecko.com/api/v3${path}`, { signal: AbortSignal.timeout(12000), headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`Datenanbieter: HTTP ${response.status}`);
  return response.json();
}
async function renderChart() {
  const request = ++state.request;
  if (!state.market) { drawChart(demoPrices(currentCoin(), state.days), false); return; }
  const key = `${state.selected}:${state.currency}:${state.days}`;
  const cached = state.charts.get(key);
  if (cached && Date.now() - cached.time < 60000) { drawChart(cached.prices, true); return; }
  $('chart').innerHTML = '';
  $('chart-source').textContent = 'Wird geladen …';
  $('chart-note').textContent = 'Kursverlauf wird von CoinGecko abgerufen …';
  try {
    const result = await fetchJSON(`/coins/${state.selected}/market_chart?vs_currency=${state.currency}&days=${state.days}`);
    if (request !== state.request) return;
    const prices = Array.isArray(result.prices) ? result.prices.filter(p => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])).sort((a,b) => a[0] - b[0]) : [];
    if (prices.length < 2) throw new Error('Keine Kursdaten');
    state.charts.set(key, { prices, time: Date.now() });
    drawChart(prices, true);
  } catch {
    if (request !== state.request) return;
    $('chart-source').textContent = 'Chart nicht verfügbar';
    $('chart-note').textContent = 'Kursverlauf momentan nicht verfügbar. Wähle den Zeitraum erneut oder lade die Kurse später neu.';
    $('chart').innerHTML = '<p class="chart-unavailable">Der Datenanbieter liefert gerade keinen Kursverlauf.</p>';
  }
}
function render() { renderCards(); renderDetails(); renderTable(); void renderChart(); }
function setStatus(message, live = false) {
  $('data-status').textContent = message;
  $('status-dot').classList.toggle('live', live);
}
async function loadMarket() {
  if (state.loading) return;
  state.loading = true;
  const currency = state.currency;
  $('refresh').disabled = true;
  $('currency').disabled = true;
  setStatus('Marktdaten werden geladen …');
  try {
    const result = await fetchJSON(`/coins/markets?vs_currency=${currency}&ids=bitcoin,ethereum,solana&sparkline=true`);
    if (!Array.isArray(result) || !COINS.every(coin => result.some(row => row.id === coin.id && Number.isFinite(row.current_price) && row.current_price > 0))) throw new Error('Unvollständige Marktdaten');
    state.market = result;
    state.updated = new Date();
    state.charts.clear();
    setStatus(`CoinGecko · geladen um ${state.updated.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr`, true);
    render();
  } catch {
    if (state.market) setStatus(`Abruf fehlgeschlagen · letzter Abruf ${state.updated.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr`);
    else setStatus('Live-Abruf nicht verfügbar · weiterhin Beispieldaten');
  } finally {
    state.loading = false;
    $('refresh').disabled = false;
    $('currency').disabled = false;
  }
}
function toggleFavorite(id) {
  state.favorites.has(id) ? state.favorites.delete(id) : state.favorites.add(id);
  try { localStorage.setItem('trading-favorites', JSON.stringify([...state.favorites])); } catch { /* Optionaler Speicher. */ }
  renderDetails(); renderTable();
}
document.addEventListener('click', event => {
  const favorite = event.target.closest('[data-favorite]');
  if (favorite) { toggleFavorite(favorite.dataset.favorite); return; }
  const button = event.target.closest('[data-coin]');
  if (!button) return;
  state.selected = button.dataset.coin;
  render();
  if (button.closest('table')) $('chart-title').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
});
$('periods').addEventListener('click', event => {
  const button = event.target.closest('[data-days]');
  if (!button) return;
  state.days = Number(button.dataset.days);
  $('periods').querySelectorAll('button').forEach(b => { b.classList.toggle('selected', b === button); b.setAttribute('aria-pressed', String(b === button)); });
  void renderChart();
});
$('favorite').addEventListener('click', () => toggleFavorite(state.selected));
$('amount').addEventListener('input', renderConverter);
$('search').addEventListener('input', renderTable);
$('sort').addEventListener('change', renderTable);
$('refresh').addEventListener('click', loadMarket);
$('currency').addEventListener('change', () => {
  const wasLive = Boolean(state.market);
  state.currency = $('currency').value;
  state.market = null;
  state.updated = null;
  setStatus('Beispieldaten · keine aktuellen Kurse');
  render();
  if (wasLive) void loadMarket();
});
function setFilter(savedOnly) {
  state.savedOnly = savedOnly;
  for (const [id, active] of [['all-coins', !savedOnly], ['saved-coins', savedOnly]]) {
    $(id).classList.toggle('selected', active);
    $(id).setAttribute('aria-pressed', String(active));
  }
  renderTable();
}
$('all-coins').addEventListener('click', () => setFilter(false));
$('saved-coins').addEventListener('click', () => setFilter(true));
render();
