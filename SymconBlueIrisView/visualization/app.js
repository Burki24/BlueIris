'use strict';

const config = window.SYMC_VISUALIZATION;
const t = key => config.translations?.[key] ?? key;
const byId = id => document.getElementById(id);
const picture = byId('stream');
// The Symcon media proxy keeps the upstream open briefly after the image is detached.
const proxyReleaseDelay = 4000;
const pending = new Map();
const requestScope = Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
let requestNumber = 0;
let selected = 0;
let selectionRevision = 0;
let streamRequest = 0;
let proxyReleaseAt = 0;
let streaming = false;
let latestState;
let currentAlerts = '';
let controlPending = false;
let disposed = false;

for (const element of document.querySelectorAll('[data-text]')) {
    element.textContent = t(element.dataset.text);
}
picture.alt = t('Live view');
byId('view-switch').setAttribute('aria-label', t('Blue Iris view'));
byId('camera-list').setAttribute('aria-label', t('Cameras'));
byId('blueiris').style.setProperty('--tile-header', (config.options.tileHeaderInset ?? 0) + 'px');
byId('blueiris').style.setProperty('--tile-action', (config.options.tileActionInset ?? 0) + 'px');

window.handleMessage = function (message) {
    try {
        const reply = typeof message === 'string' ? JSON.parse(message) : message;
        pending.get(reply?.request)?.(reply);
    } catch {
        // This visualization only consumes replies to its own requests.
    }
};

function sameServer(path) {
    const origin = window.SymconHTTPOrigin?.resolve(window);
    if (!origin) throw new Error(t('The Symcon connection address is unavailable.'));
    return new URL(path, origin).href;
}

async function send(operation, camera, value) {
    const request = { request: requestScope + '-' + ++requestNumber, operation, camera, value };
    if (config.mode === 'ipsview') {
        const endpoint = config.runtime?.endpoint;
        if (!/^\/hook\/blueiris-view-\d+$/.test(endpoint) || !config.runtime?.token) {
            throw new Error(t('Cannot reach the Blue Iris view.'));
        }
        const response = await fetch(sameServer(endpoint), {
            method: 'POST',
            body: new URLSearchParams({ token: config.runtime.token, request: JSON.stringify(request) }),
            credentials: 'omit',
            redirect: 'error',
            cache: 'no-store'
        });
        if (!response.ok) throw new Error(t('Cannot reach the Blue Iris view.'));
        return response.json();
    }

    for (let attempt = 0; attempt < 30 && typeof window.requestAction !== 'function'; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    if (typeof window.requestAction !== 'function') throw new Error(t('Cannot reach the Blue Iris view.'));

    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            pending.delete(request.request);
            reject(new Error(t('The request timed out.')));
        }, 20000);
        pending.set(request.request, reply => {
            clearTimeout(timeout);
            pending.delete(request.request);
            resolve(reply);
        });
        try {
            window.requestAction('BlueIrisView', JSON.stringify(request));
        } catch (error) {
            clearTimeout(timeout);
            pending.delete(request.request);
            reject(error);
        }
    });
}

async function refresh() {
    const camera = selected;
    const revision = selectionRevision;
    try {
        const result = await send('status', camera);
        if (!disposed && selectionRevision === revision) render(result.state);
    } catch (error) {
        if (!disposed && selectionRevision === revision) byId('feedback').textContent = error.message;
    }
}

function text(value) {
    return value == null || value === '' ? '–' : String(value);
}

function option(value, label) {
    return new Option(label, String(value));
}

function setOptions(select, entries, value) {
    if (select.matches(':focus') && select.options.length > 0) return;
    const old = Array.from(select.options, o => [o.value, o.textContent]);
    if (JSON.stringify(old) !== JSON.stringify(entries.map(([id, name]) => [String(id), name]))) {
        select.replaceChildren(...entries.map(([id, name]) => option(id, name)));
    }
    select.value = String(value);
}

function render(state) {
    latestState = state;
    const detail = state.detail;
    byId('feedback').textContent = state.ready ? '' : t('Select a system instance with a connected Blue Iris gateway.');
    byId('summary').hidden = !state.ready || selected !== 0;
    byId('details').hidden = !detail;
    byId('camera-select').hidden = !state.cameras?.length;
    byId('all').hidden = !state.ready;
    byId('all').disabled = !state.all;
    byId('all').setAttribute('aria-pressed', String(Boolean(detail?.group)));
    byId('overview').setAttribute('aria-pressed', String(selected === 0));
    setOptions(byId('cameras'), [[0, t('Choose a camera')], ...(state.cameras ?? []).map(c => [c.id, c.name])], detail?.group ? 0 : selected);
    if (selected === 0 && state.ready) renderSummary(state);
    if (detail) {
        renderDetails(detail);
    } else {
        stopStream();
        if (selected !== 0) {
            byId('feedback').textContent = t('The selected camera is unavailable.');
        }
    }
}

function renderSummary(state) {
    byId('system-name').textContent = state.label;
    const values = [
        ['Connection', t(state.connected ? 'Connected' : 'Unavailable')],
        ['Last successful connection', state.last ? new Date(state.last * 1000).toLocaleString() : null],
        ['Profile', [state.profileName, t(['Schedule', 'Hold', 'Temporary'][state.profileMode] ?? '')].filter(Boolean).join(' · ')],
        ['Cameras without signal', state.noSignal],
        ['Warnings', state.warnings],
        ['Storage', state.storage]
    ];
    const status = byId('status');
    status.replaceChildren();
    for (const [label, value] of values) {
        const term = document.createElement('dt');
        term.textContent = t(label);
        const definition = document.createElement('dd');
        definition.textContent = text(value);
        status.append(term, definition);
    }
    byId('profile-controls').hidden = !Object.keys(state.profiles).length;
    setOptions(byId('profiles'), Object.entries(state.profiles), state.profile);
    const list = byId('camera-list');
    if (list.contains(document.activeElement)) return;
    list.replaceChildren(...state.cameras.map(camera => {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.textContent = camera.name + (camera.loss === true ? ' · ' + t('No signal') : camera.on === false ? ' · ' + t('Unavailable') : '');
        button.addEventListener('click', () => select(camera.id));
        item.append(button);
        return item;
    }));
}

function renderDetails(detail) {
    byId('camera-name').textContent = detail.group ? t('All cameras') : detail.name;
    byId('native').hidden = !detail.native || typeof window.openObject !== 'function';
    byId('play').hidden = !detail.live || streaming;
    byId('stop').hidden = !streaming;
    byId('camera-status').textContent = [detail.paused ? t('Paused') : '', detail.recording ? t('Recording') : ''].filter(Boolean).join(' · ');
    byId('pause').hidden = !detail.control;
    byId('pause').disabled = detail.paused === true;
    byId('record').hidden = !detail.control || typeof detail.manual !== 'boolean';
    byId('record').textContent = t(detail.manual ? 'Stop manual recording' : 'Start manual recording');
    byId('snapshot').hidden = !detail.snapshot;
    if (detail.alerts !== currentAlerts) {
        currentAlerts = detail.alerts;
        renderAlerts(detail.alerts);
    }
}

function renderAlerts(html) {
    const source = document.createElement('template');
    source.innerHTML = html;
    const list = byId('alert-list');
    list.replaceChildren();
    byId('alerts').hidden = !html;
    for (const row of source.content.querySelectorAll('article')) {
        const article = document.createElement('article');
        const thumbnail = row.querySelector('img')?.getAttribute('src');
        if (thumbnail && /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(thumbnail)) {
            const image = document.createElement('img');
            image.src = thumbnail;
            image.alt = t('Alert thumbnail');
            article.append(image);
        }
        const caption = document.createElement('p');
        caption.textContent = Array.from(row.childNodes)
            .filter(node => node.nodeType === Node.TEXT_NODE || node.nodeName === 'STRONG')
            .map(node => node.textContent.trim()).filter(Boolean).join(' · ');
        article.append(caption);
        const url = row.querySelector('a')?.getAttribute('href');
        if (url && /^https?:\/\/[^/?#@]+\/ui3\.htm\?rec=\d+(?:-\d+)?$/i.test(url)) {
            const link = document.createElement('a');
            link.href = url;
            link.textContent = t('Open clip in Blue Iris');
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            article.append(link);
        }
        list.append(article);
    }
    if (html && list.childElementCount === 0) list.textContent = t('No recent alerts');
}

function stopStream() {
    streamRequest++;
    streaming = false;
    if (picture.hasAttribute('src')) {
        picture.removeAttribute('src');
        proxyReleaseAt = performance.now() + proxyReleaseDelay;
    }
    picture.hidden = true;
    byId('play').hidden = !latestState?.detail?.live;
    byId('stop').hidden = true;
    byId('stream-status').textContent = '';
}

async function playStream() {
    stopStream();
    const camera = selected;
    const request = streamRequest;
    const message = byId('stream-status');
    if (!latestState?.detail?.live) {
        message.textContent = t('No compatible live stream is configured.');
        return;
    }
    streaming = true;
    byId('play').hidden = true;
    byId('stop').hidden = false;
    try {
        const remaining = proxyReleaseAt - performance.now();
        if (remaining > 0) {
            message.textContent = t('Waiting for the previous stream to finish…');
            await new Promise(resolve => setTimeout(resolve, remaining));
        }
        if (disposed || document.hidden || request !== streamRequest || camera !== selected) return;
        message.textContent = t('Opening live view…');
        const result = await send('stream', camera);
        if (disposed || document.hidden || request !== streamRequest || camera !== selected) return;
        if (!/^\/proxy\/\d+\?authorization=[A-Za-z0-9%]+$/.test(result.stream ?? '')) {
            throw new Error(t(result.error ?? 'Live stream could not be opened.'));
        }
        picture.src = sameServer(result.stream);
        picture.hidden = false;
    } catch (error) {
        if (request !== streamRequest) return;
        stopStream();
        message.textContent = error.message;
    }
}

async function select(camera) {
    if (camera === selected) return;
    selected = camera;
    const revision = ++selectionRevision;
    stopStream();
    byId('summary').hidden = camera !== 0;
    byId('details').hidden = true;
    await refresh();
    if (selectionRevision !== revision || disposed) return;
    window.scrollTo(0, 0);
    if (camera && latestState?.detail?.id === camera && !document.hidden) {
        await playStream();
    }
}

async function control(action, value) {
    if (controlPending) return;
    controlPending = true;
    const camera = selected;
    const revision = selectionRevision;
    byId('feedback').textContent = t('Waiting for Blue Iris…');
    try {
        const result = await send(action, camera, value);
        if (disposed || selectionRevision !== revision) return;
        if (result.state) render(result.state);
        byId('feedback').textContent = t(result.error ?? result.notice ?? '');
    } catch (error) {
        if (!disposed && selectionRevision === revision) byId('feedback').textContent = error.message;
    } finally {
        controlPending = false;
    }
}

picture.addEventListener('load', () => { byId('stream-status').textContent = ''; });
picture.addEventListener('error', () => {
    if (!picture.hasAttribute('src')) return;
    stopStream();
    byId('stream-status').textContent = t('Live stream could not be opened.');
});
byId('overview').addEventListener('click', () => select(0));
byId('all').addEventListener('click', () => select(latestState?.all ?? 0));
byId('cameras').addEventListener('change', event => select(Number(event.target.value)));
byId('play').addEventListener('click', playStream);
byId('stop').addEventListener('click', stopStream);
byId('native').addEventListener('click', () => {
    const media = latestState?.detail?.native;
    if (!media || typeof window.openObject !== 'function') return;
    stopStream();
    window.openObject(media);
});
byId('pause').addEventListener('click', () => control('pause'));
byId('record').addEventListener('click', () => control('record', !latestState?.detail?.manual));
byId('snapshot').addEventListener('click', () => control('snapshot'));
byId('temporary').addEventListener('click', () => control('profile', {mode: 2, profile: Number(byId('profiles').value)}));
byId('hold').addEventListener('click', () => control('profile', {mode: 1, profile: Number(byId('profiles').value)}));
byId('schedule').addEventListener('click', () => control('profile', {mode: 0, profile: -1}));
document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopStream();
    else refresh();
});
const poll = setInterval(() => {
    if (!document.hidden && !controlPending) refresh();
}, 15000);
window.addEventListener('pagehide', () => {
    disposed = true;
    clearInterval(poll);
    stopStream();
}, { once: true });
refresh();
