'use strict';

const config = window.SYMC_VISUALIZATION;
const t = key => config.translations?.[key] ?? key;
const byId = id => document.getElementById(id);
const picture = byId('stream');
const imageFrame = byId('image-frame');
const streamDialog = byId('stream-dialog');
const openStreamDialog = byId('open-stream-dialog');
const zoomControls = byId('image-zoom');
const zoomIn = byId('image-zoom-in');
const zoomOut = byId('image-zoom-out');
const zoomReset = byId('image-zoom-reset');
const ptzPreset = byId('ptz-preset');
const mobileCameraSections = byId('camera-sections-mobile');
const imageZoomStep = .25;
const maxImageZoom = 3;
const imageWheelStepDelta = 120;
const imageWheelZoomFactor = 1.05;
// The Symcon media proxy keeps the upstream open briefly after the image is detached.
const proxyReleaseDelay = 4000;
const pending = new Map();
const requestScope = Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
let requestNumber = 0;
let selected = 0;
let page = 'cameras';
let cameraSection = 'live';
let streamOnOpen = true;
let settingsCamera = 0;
let cameraDraft = null;
let profileDraft = null;
let cameraListKey = '';
let selectionRevision = 0;
let statusRevision = 0;
let streamRequest = 0;
let proxyReleaseAt = 0;
let streaming = false;
let latestState;
let currentAlerts;
let controlPending = false;
let disposed = false;
let imageZoom = 1;
let imagePanX = 0;
let imagePanY = 0;
let backdropPress = null;
const imagePointers = new Map();

for (const element of document.querySelectorAll('[data-text]')) {
    element.textContent = t(element.dataset.text);
}
for (const element of document.querySelectorAll('[data-label]')) {
    element.setAttribute('aria-label', t(element.dataset.label));
}
const sidebarCameraSections = mobileCameraSections.cloneNode(true);
sidebarCameraSections.removeAttribute('id');
for (const sections of [mobileCameraSections, sidebarCameraSections]) {
    for (const button of sections.querySelectorAll('[data-camera-section]')) {
        button.addEventListener('click', () => navigate('cameras', selected, button.dataset.cameraSection));
    }
}
picture.alt = t('Live view');
byId('view-switch').setAttribute('aria-label', t('Blue Iris view'));
byId('camera-list').setAttribute('aria-label', t('Cameras'));
byId('blueiris').style.setProperty('--symc-tile-header-inset', (config.options.tileHeaderInset ?? 0) + 'px');
byId('blueiris').style.setProperty('--symc-tile-action-inset', (config.options.tileActionInset ?? 0) + 'px');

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
    const request = ++statusRevision;
    try {
        const result = await send('status', camera);
        if (disposed || selectionRevision !== revision || statusRevision !== request) return;
        render(result.state);
        if (streamOnOpen && page === 'cameras' && cameraSection === 'live' && result.state.detail?.live && !document.hidden) {
            streamOnOpen = false;
            await playStream();
        }
    } catch (error) {
        if (!disposed && selectionRevision === revision && statusRevision === request) {
            setFeedback(byId('feedback'), error.message, true);
        }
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
    const contrastChanged = latestState?.autoClipContrast !== state.autoClipContrast;
    latestState = state;
    if (contrastChanged) updateToolkitMarkers();
    const detail = page === 'cameras' ? state.detail : null;
    const individual = detail?.group === false;
    const recordings = individual && cameraSection === 'recordings';
    setFeedback(byId('feedback'), state.ready ? '' : t('Select a system instance with a connected Blue Iris gateway.'), !state.ready);
    byId('summary').hidden = page !== 'information' || !state.ready;
    byId('preferences').hidden = page !== 'settings' || !state.ready;
    byId('details').hidden = !detail;
    byId('live-view').hidden = !detail || recordings;
    byId('alerts').hidden = !recordings;
    byId('camera-select').hidden = !state.cameras?.length;
    renderCameraList(state.cameras ?? [], individual);
    if (!byId('summary').hidden) renderSummary(state);
    if (!byId('preferences').hidden) renderSettings(state);
    if (recordings) {
        byId('recordings-camera-name').textContent = detail.name;
        if (detail.alerts !== currentAlerts) {
            currentAlerts = detail.alerts;
            renderAlerts(detail.alerts);
        }
    } else if (detail) {
        if (!detail.live && streaming) stopStream();
        renderDetails(detail);
    } else {
        if (streaming) stopStream();
        if (page === 'cameras' && selected !== 0 && state.ready) {
            setFeedback(byId('feedback'), t('The selected camera is unavailable.'), true);
        }
    }
}

function profileStatus(state) {
    return [state.profileName, t(['Schedule', 'Hold', 'Temporary'][state.profileMode] ?? '')].filter(Boolean).join(' · ');
}

function luminance([r, g, b]) {
    const linear = value => {
        const v = value / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b);
}

// Respect each output's actual background, including the original IPSView layout.
function clipText(accent, background) {
    const rgb = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(background);
    if (!latestState?.autoClipContrast || !rgb) return accent;
    const surface = luminance(rgb.slice(1).map(Number)) + .05;
    const text = luminance(accent.slice(1).match(/../g).map(pair => parseInt(pair, 16))) + .05;
    if (Math.max(surface, text) / Math.min(surface, text) >= 4.5) return accent;
    return surface / .05 >= 1.05 / surface ? '#000000' : '#FFFFFF';
}

// Keep status text readable even when a supplied color matches the page background.
// The toolkit style is injected after the application script in native tiles.
function updateToolkitMarkers() {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    const accent = style.getPropertyValue('--visu-toolkit-design-accent').trim();
    const hasDesign = /^#[0-9a-f]{6}$/i.test(accent);
    root.toggleAttribute('data-clip-design', hasDesign);
    root.toggleAttribute('data-clip-focus', hasDesign && /^#[0-9a-f]{6}$/i.test(style.getPropertyValue('--visu-toolkit-on-accent').trim()));
    if (hasDesign) {
        root.style.setProperty('--bi-clip-color', clipText(accent, style.backgroundColor));
    } else {
        root.style.removeProperty('--bi-clip-color');
    }
    for (const role of ['info', 'ok', 'warning', 'error', 'event', 'task', 'neutral', 'all']) {
        const color = style.getPropertyValue('--visu-toolkit-' + role).trim();
        if (!/^#[0-9a-f]{6}$/i.test(color)) {
            root.style.removeProperty('--bi-marker-' + role);
            if (role === 'error') root.style.removeProperty('--bi-on-error');
            continue;
        }
        root.style.setProperty('--bi-marker-' + role, '""');
        if (role === 'error') {
            const light = luminance(color.slice(1).match(/../g).map(pair => parseInt(pair, 16)));
            root.style.setProperty('--bi-on-error', light > .179 ? '#000' : '#fff');
        }
    }
}

document.addEventListener('DOMContentLoaded', updateToolkitMarkers);
window.addEventListener('visu-toolkit-colors', updateToolkitMarkers);

function renderSummary(state) {
    byId('system-name').textContent = state.label;
    const values = [
        ['Connection', t(state.connected ? 'Connected' : 'Unavailable'), state.connected ? 'ok' : 'error'],
        ['Last successful connection', state.last ? new Date(state.last * 1000).toLocaleString() : null],
        ['Profile', profileStatus(state), 'info'],
        ['Cameras without signal', state.noSignal],
        ['Warnings', state.warnings, state.warnings > 0 ? 'warning' : ''],
        ['Storage', state.storage]
    ];
    const status = byId('status');
    status.replaceChildren();
    for (const [label, value, role] of values) {
        const term = document.createElement('dt');
        term.textContent = t(label);
        const definition = document.createElement('dd');
        if (role) definition.dataset.status = role;
        definition.textContent = text(value);
        status.append(term, definition);
    }
}

function renderCameraList(cameras, individual) {
    setOptions(byId('cameras'), [[0, t('Choose a camera')], ...cameras.map(c => [c.id, c.name])], selected);
    const list = byId('camera-list');
    const entries = cameras.map(camera => {
        let label = camera.name;
        let role = camera.on === true ? 'ok' : '';
        if (camera.enabled === false) {
            label += ' · ' + t('Disabled');
            role = 'neutral';
        } else if (camera.loss === true) {
            label += ' · ' + t('No signal');
            role = 'warning';
        } else if (camera.on === false) {
            label += ' · ' + t('Unavailable');
            role = 'error';
        }
        return [camera.id, label, role];
    });
    const key = JSON.stringify(entries);
    if (key !== cameraListKey && !list.contains(document.activeElement)) {
        cameraListKey = key;
        list.replaceChildren(...entries.map(([id, label, role]) => {
            const item = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.camera = id;
            button.dataset.status = role;
            button.textContent = label;
            button.addEventListener('click', () => navigate('cameras', id));
            item.append(button);
            return item;
        }));
    }
    for (const button of list.querySelectorAll('[data-camera]')) {
        button.setAttribute('aria-pressed', String(page === 'cameras' && Number(button.dataset.camera) === selected));
    }
    const activeCamera = individual ? list.querySelector('[data-camera][aria-pressed="true"]')?.parentElement : null;
    if (activeCamera && activeCamera !== sidebarCameraSections.parentElement) activeCamera.append(sidebarCameraSections);
    sidebarCameraSections.hidden = !activeCamera;
    mobileCameraSections.hidden = !individual;
    for (const sections of [mobileCameraSections, sidebarCameraSections]) {
        for (const button of sections.querySelectorAll('[data-camera-section]')) {
            button.setAttribute('aria-pressed', String(button.dataset.cameraSection === cameraSection));
        }
    }
}

function renderSettings(state) {
    const profiles = Object.entries(state.profiles);
    byId('profile-controls').hidden = profiles.length === 0;
    byId('profile-status').textContent = profileStatus(state);
    setOptions(byId('profiles'), profiles, profileDraft ?? state.profile);
    const cameras = state.cameras.filter(camera => camera.configure && typeof camera.enabled === 'boolean');
    let active = cameras.find(camera => camera.id === settingsCamera);
    if (!active) {
        active = cameras[0];
        settingsCamera = active?.id ?? 0;
        cameraDraft = null;
    }
    byId('controls-unavailable').hidden = profiles.length > 0 || cameras.length > 0;
    byId('camera-controls').hidden = !active;
    setOptions(byId('settings-camera'), cameras.map(camera => [camera.id, camera.name]), settingsCamera);
    byId('camera-enabled').checked = cameraDraft ?? active?.enabled ?? false;
    byId('apply-camera').disabled = !active || cameraDraft === null || cameraDraft === active.enabled;
}

function renderDetails(detail) {
    byId('camera-name').textContent = detail.group ? t('All cameras') : detail.name;
    byId('native').hidden = !detail.native || typeof window.openObject !== 'function';
    byId('play').hidden = !detail.live || streaming;
    byId('stop').hidden = !streaming;
    const status = byId('camera-status');
    status.replaceChildren();
    for (const [active, label, role] of [[detail.disabled, 'Disabled', 'neutral'], [detail.paused, 'Paused', 'warning'], [detail.recording, 'Recording', 'event']]) {
        if (!active) continue;
        const item = document.createElement('span');
        item.dataset.status = role;
        item.textContent = t(label);
        if (status.childElementCount) status.append(' · ');
        status.append(item);
    }
    byId('pause').hidden = !detail.control;
    byId('pause').disabled = detail.paused === true;
    byId('record').hidden = !detail.control || typeof detail.manual !== 'boolean';
    byId('record').textContent = t(detail.manual ? 'Stop manual recording' : 'Start manual recording');
    byId('snapshot').hidden = !detail.snapshot;
    byId('ptz-controls').hidden = !detail.ptz;
}

function renderAlerts(html) {
    const source = document.createElement('template');
    source.innerHTML = html;
    const list = byId('alert-list');
    // Keep the original URL and markup checks. Never import camera HTML or CSS into the page.
    const wrapper = source.content.firstElementChild;
    for (const name of ['color', 'background', 'focus', 'text']) {
        const value = wrapper?.getAttribute('data-clip-' + name);
        const property = '--bi-camera-' + name;
        if (/^#[0-9a-f]{6}$/i.test(value)) list.style.setProperty(property, value);
        else list.style.removeProperty(property);
    }
    list.replaceChildren();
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
        caption.dataset.status = 'event';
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
    list.dataset.status = list.childElementCount === 0 ? 'neutral' : '';
    if (list.childElementCount === 0) list.textContent = t('No recent alerts');
}

function fittedImageScale() {
    // Count only the fitted image, excluding the black bars from object-fit: contain.
    return picture.naturalWidth && picture.naturalHeight
        ? Math.min(picture.clientWidth / picture.naturalWidth, picture.clientHeight / picture.naturalHeight)
        : 0;
}

function setImagePan(x, y) {
    const fit = fittedImageScale();
    const maxX = Math.max(0, (picture.naturalWidth * fit * imageZoom - imageFrame.clientWidth) / 2);
    const maxY = Math.max(0, (picture.naturalHeight * fit * imageZoom - imageFrame.clientHeight) / 2);
    imagePanX = Math.max(-maxX, Math.min(maxX, x));
    imagePanY = Math.max(-maxY, Math.min(maxY, y));
    picture.style.setProperty('--image-pan-x', imagePanX + 'px');
    picture.style.setProperty('--image-pan-y', imagePanY + 'px');
}

function clearImagePointers() {
    const ids = [...imagePointers.keys()];
    imagePointers.clear();
    picture.classList.remove('is-dragging');
    for (const id of ids) {
        if (picture.hasPointerCapture(id)) picture.releasePointerCapture(id);
    }
}

function imageAnchor(x, y) {
    const frame = imageFrame.getBoundingClientRect();
    return {
        x: ((x - frame.left) / frame.width - .5) * imageFrame.clientWidth,
        y: ((y - frame.top) / frame.height - .5) * imageFrame.clientHeight
    };
}

function setImageZoom(factor, from = {x: 0, y: 0}, to = from) {
    const previousZoom = imageZoom;
    imageZoom = Math.min(maxImageZoom, Math.max(1, factor));
    picture.style.setProperty('--image-zoom-factor', String(imageZoom));
    picture.classList.toggle('is-pannable', imageZoom > 1);
    picture.classList.toggle('is-dragging', imageZoom > 1 && imagePointers.size > 0);
    if (imageZoom === 1) {
        setImagePan(0, 0);
    } else {
        const ratio = imageZoom / previousZoom;
        setImagePan(to.x + (imagePanX - from.x) * ratio, to.y + (imagePanY - from.y) * ratio);
    }
    zoomIn.disabled = imageZoom === maxImageZoom;
    zoomOut.disabled = zoomReset.disabled = imageZoom === 1;
}

function moveImageFrame(container, before = null) {
    clearImagePointers();
    const previousFit = imageZoom > 1 ? fittedImageScale() : 0;
    container.insertBefore(imageFrame, before);
    if (previousFit > 0) {
        const ratio = fittedImageScale() / previousFit;
        setImagePan(imagePanX * ratio, imagePanY * ratio);
    }
}

function closeStreamDialog() {
    if (!streamDialog.open) return;
    backdropPress = null;
    moveImageFrame(byId('player'), byId('stream-status'));
    streamDialog.close();
}

function isStreamBackdrop(event) {
    if (event.target === streamDialog) return true;
    if (event.target !== picture) return false;
    const point = imageAnchor(event.clientX, event.clientY);
    const halfScale = fittedImageScale() * imageZoom / 2;
    return Math.abs(point.x - imagePanX) > picture.naturalWidth * halfScale
        || Math.abs(point.y - imagePanY) > picture.naturalHeight * halfScale;
}

function stopStream() {
    streamRequest++;
    streaming = false;
    if (picture.hasAttribute('src')) {
        picture.removeAttribute('src');
        proxyReleaseAt = performance.now() + proxyReleaseDelay;
    }
    picture.hidden = true;
    openStreamDialog.hidden = true;
    closeStreamDialog();
    zoomControls.hidden = true;
    picture.classList.remove('is-zoomable');
    clearImagePointers();
    setImageZoom(1);
    byId('play').hidden = !latestState?.detail?.live;
    byId('stop').hidden = true;
    byId('stream-status').textContent = '';
}

async function playStream() {
    stopStream();
    const detail = latestState?.detail;
    const camera = detail?.id;
    const request = streamRequest;
    const message = byId('stream-status');
    if (page !== 'cameras' || cameraSection !== 'live' || !detail?.live) {
        message.dataset.status = 'neutral';
        message.textContent = t('No compatible live stream is configured.');
        return;
    }
    message.dataset.status = 'info';
    streaming = true;
    byId('play').hidden = true;
    byId('stop').hidden = false;
    try {
        const remaining = proxyReleaseAt - performance.now();
        if (remaining > 0) {
            message.textContent = t('Waiting for the previous stream to finish…');
            await new Promise(resolve => setTimeout(resolve, remaining));
        }
        if (disposed || document.hidden || request !== streamRequest || camera !== latestState?.detail?.id) return;
        message.textContent = t('Opening live view…');
        const result = await send('stream', camera);
        if (disposed || document.hidden || request !== streamRequest || camera !== latestState?.detail?.id) return;
        if (!/^\/proxy\/\d+\?authorization=[A-Za-z0-9%]+$/.test(result.stream ?? '')) {
            throw new Error(t(result.error ?? 'Live stream could not be opened.'));
        }
        picture.src = sameServer(result.stream);
        picture.hidden = false;
    } catch (error) {
        if (request !== streamRequest) return;
        stopStream();
        message.dataset.status = 'error';
        message.textContent = error.message;
    }
}

async function navigate(nextPage, camera = 0, section = 'live') {
    if (camera === selected && nextPage === page && section === cameraSection) return;
    if (nextPage === 'settings' && selected !== 0) settingsCamera = selected;
    page = nextPage;
    cameraSection = section;
    streamOnOpen = page === 'cameras' && cameraSection === 'live';
    selected = camera;
    ++selectionRevision;
    cameraDraft = null;
    profileDraft = null;
    ptzPreset.selectedIndex = 0;
    byId('ptz-status').textContent = '';
    stopStream();
    byId('overview').setAttribute('aria-pressed', String(page === 'cameras' && camera === 0));
    byId('information').setAttribute('aria-pressed', String(page === 'information'));
    byId('settings').setAttribute('aria-pressed', String(page === 'settings'));
    byId('summary').hidden = true;
    byId('details').hidden = true;
    byId('preferences').hidden = true;
    byId('layout').scrollTop = 0;
    await refresh();
}

function setFeedback(element, text, error = false, role = 'ok') {
    element.dataset.error = String(error);
    element.dataset.status = text ? (error ? 'error' : role) : '';
    element.textContent = text;
}

async function control(action, value, camera = selected) {
    if (controlPending) return;
    controlPending = true;
    ++statusRevision;
    const revision = selectionRevision;
    const feedback = byId(action === 'ptz' ? 'ptz-status' : 'feedback');
    setFeedback(feedback, t('Waiting for Blue Iris…'), false, 'task');
    try {
        const result = await send(action, camera, value);
        if (disposed || selectionRevision !== revision) return;
        if (result.state) {
            if (action === 'profile') profileDraft = null;
            if (action === 'cameraEnabled' && camera === settingsCamera) cameraDraft = null;
            render(result.state);
        }
        setFeedback(feedback, t(result.error ?? result.notice ?? ''), Boolean(result.error));
    } catch (error) {
        if (!disposed && selectionRevision === revision) setFeedback(feedback, error.message, true);
    } finally {
        controlPending = false;
    }
}

picture.addEventListener('load', () => {
    byId('stream-status').textContent = '';
    openStreamDialog.hidden = picture.hidden;
    zoomControls.hidden = picture.hidden || latestState?.detail?.group !== false;
    picture.classList.toggle('is-zoomable', !zoomControls.hidden);
    if (imageZoom > 1) setImagePan(imagePanX, imagePanY);
});
new ResizeObserver(() => {
    if (imageZoom > 1) setImagePan(imagePanX, imagePanY);
}).observe(imageFrame);
picture.addEventListener('pointerdown', event => {
    if (zoomControls.hidden || event.button !== 0 || imagePointers.size === 2) return;
    const first = imagePointers.values().next().value;
    if (first && (first.type !== 'touch' || event.pointerType !== 'touch')) return;
    if (event.pointerType !== 'touch' && imageZoom === 1) return;
    picture.setPointerCapture(event.pointerId);
    imagePointers.set(event.pointerId, {type: event.pointerType, x: event.clientX, y: event.clientY});
    picture.classList.toggle('is-dragging', imageZoom > 1);
});
picture.addEventListener('pointermove', event => {
    const previous = imagePointers.get(event.pointerId);
    if (!previous) return;
    const {clientX: x, clientY: y} = event;
    const other = [...imagePointers].find(([id]) => id !== event.pointerId)?.[1];
    imagePointers.set(event.pointerId, {type: previous.type, x, y});
    if (other) {
        const distance = Math.hypot(previous.x - other.x, previous.y - other.y);
        if (distance === 0) return;
        const nextDistance = Math.hypot(x - other.x, y - other.y);
        const from = imageAnchor((previous.x + other.x) / 2, (previous.y + other.y) / 2);
        const to = imageAnchor((x + other.x) / 2, (y + other.y) / 2);
        setImageZoom(imageZoom * nextDistance / distance, from, to);
    } else if (imageZoom > 1) {
        setImagePan(imagePanX + x - previous.x, imagePanY + y - previous.y);
    }
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    picture.addEventListener(type, event => {
        if (imagePointers.delete(event.pointerId) && imagePointers.size === 0) picture.classList.remove('is-dragging');
    });
}
window.SymconVisualizationInteraction?.registerWheelRegion(imageFrame, event => {
    if (zoomControls.hidden || event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return false;
    const steps = Math.max(-1, Math.min(1, -event.deltaY / imageWheelStepDelta));
    const anchor = imageAnchor(event.clientX, event.clientY);
    setImageZoom(imageZoom * imageWheelZoomFactor ** steps, anchor);
    return true;
});
picture.addEventListener('error', () => {
    if (!picture.hasAttribute('src')) return;
    stopStream();
    byId('stream-status').dataset.status = 'error';
    byId('stream-status').textContent = t('Live stream could not be opened.');
});
byId('overview').addEventListener('click', () => navigate('cameras'));
byId('information').addEventListener('click', () => navigate('information'));
byId('settings').addEventListener('click', () => navigate('settings'));
byId('cameras').addEventListener('change', event => navigate('cameras', Number(event.target.value)));
byId('play').addEventListener('click', () => { streamOnOpen = false; playStream(); });
byId('stop').addEventListener('click', () => { streamOnOpen = false; stopStream(); });
openStreamDialog.addEventListener('click', () => {
    if (openStreamDialog.hidden || streamDialog.open) return;
    byId('stream-dialog-title').textContent = byId('camera-name').textContent;
    streamDialog.showModal();
    moveImageFrame(streamDialog);
});
byId('close-stream-dialog').addEventListener('click', closeStreamDialog);
streamDialog.addEventListener('pointerdown', event => {
    backdropPress = event.isPrimary && event.button === 0 && isStreamBackdrop(event)
        ? {x: event.clientX, y: event.clientY}
        : null;
});
streamDialog.addEventListener('pointercancel', () => { backdropPress = null; });
streamDialog.addEventListener('click', event => {
    const start = backdropPress;
    backdropPress = null;
    if (start && isStreamBackdrop(event) && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) {
        closeStreamDialog();
    }
});
streamDialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeStreamDialog();
});
zoomIn.addEventListener('click', () => setImageZoom(imageZoom + imageZoomStep));
zoomOut.addEventListener('click', () => setImageZoom(imageZoom - imageZoomStep));
zoomReset.addEventListener('click', () => setImageZoom(1));
byId('native').addEventListener('click', () => {
    const media = latestState?.detail?.native;
    if (!media || typeof window.openObject !== 'function') return;
    stopStream();
    window.openObject(media);
});
byId('pause').addEventListener('click', () => control('pause'));
byId('record').addEventListener('click', () => control('record', !latestState?.detail?.manual));
byId('snapshot').addEventListener('click', () => control('snapshot'));
for (const button of byId('ptz-controls').querySelectorAll('[data-ptz]')) {
    button.addEventListener('click', () => control('ptz', Number(button.dataset.ptz)));
}
for (let preset = 1; preset <= 20; preset++) {
    ptzPreset.add(option(100 + preset, String(preset)));
}
byId('ptz-go').addEventListener('click', () => control('ptz', Number(ptzPreset.value)));
byId('profiles').addEventListener('change', event => { profileDraft = Number(event.target.value); });
byId('temporary').addEventListener('click', () => control('profile', {mode: 2, profile: Number(byId('profiles').value)}));
byId('hold').addEventListener('click', () => control('profile', {mode: 1, profile: Number(byId('profiles').value)}));
byId('schedule').addEventListener('click', () => control('profile', {mode: 0, profile: -1}));
byId('settings-camera').addEventListener('change', event => {
    settingsCamera = Number(event.target.value);
    cameraDraft = null;
    renderSettings(latestState);
});
byId('camera-enabled').addEventListener('change', event => {
    cameraDraft = event.target.checked;
    renderSettings(latestState);
});
byId('apply-camera').addEventListener('click', () => {
    if (cameraDraft !== null) control('cameraEnabled', cameraDraft, settingsCamera);
});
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
