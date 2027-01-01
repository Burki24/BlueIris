// Optional offline browser regression. Run with Node.js, Playwright and its Chromium installed.
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const asset = name => fs.readFileSync(path.join(__dirname, '../SymconBlueIrisView/visualization', name), 'utf8');
const clip = '<article><strong>12:34</strong><a href="https://example.invalid/ui3.htm?rec=123-45">Clip</a></article>';
const camera = '<div data-clip-color="#123456" data-clip-background="#EEEEEE" data-clip-focus="#224466" data-clip-text="#FFFFFF">' + clip + '</div>';
const white = 'rgb(255, 255, 255)';
const black = 'rgb(0, 0, 0)';
const accent = 'rgb(0, 205, 171)';
const clear = 'rgba(0, 0, 0, 0)';

async function exercise(page, ipsView, auto) {
    const config = { mode: ipsView ? 'ipsview' : 'symcon', options: {} };
    const html = asset('index.html')
        .replace('{{HTML_CLASSES}}', ipsView ? 'ipsview-mode' : '')
        .replace('{{ROOT_FONT_SIZE}}', '100%')
        .replace('{{VISUALIZATION_THEME}}', '#blueiris{display:flex;flex-direction:column;height:95vh}')
        .replace('{{MODULE_STYLE}}', asset('style.css'))
        .replace('{{IPSVIEW_STYLE}}', ':root{--symc-background:#FFFFFF;--ipsview-role-view-background:#FFFFFF;--symc-text:#101112;--ipsview-role-text-primary:#101112}')
        .replace('{{BOOTSTRAP_JSON}}', JSON.stringify(config))
        .replace('{{ORIGIN_SCRIPT}}', 'window.requestAction = () => {};')
        .replace('{{MODULE_SCRIPT}}', () => asset('app.js'));
    await page.setContent(html);
    const status = (enabled, markup) => page.evaluate(([enabled, alerts]) => {
        cameraSection = 'recordings';
        render({ready: true, autoClipContrast: enabled, detail: {name: 'Test', group: false, alerts}});
    }, [enabled, markup]);
    await status(auto, camera);
    const link = page.locator('#alert-list a').first();
    const colors = () => link.evaluate(a => {
        const s = getComputedStyle(a);
        return [s.color, s.backgroundColor];
    });
    const theme = (color, surface, foreground) => page.evaluate(([color, surface, foreground]) => {
        const style = document.documentElement.style;
        style.setProperty('--visu-toolkit-design-accent', color);
        style.setProperty('--visu-toolkit-on-accent', foreground);
        style.setProperty('--symc-background', surface);
        style.setProperty('--ipsview-role-view-background', surface);
        window.dispatchEvent(new Event('visu-toolkit-colors'));
    }, [color, surface, foreground]);

    assert.deepEqual(await colors(), ['rgb(18, 52, 86)', 'rgb(238, 238, 238)']);
    await page.keyboard.press('Tab');
    await link.focus();
    assert(await link.evaluate(a => a.matches(':focus-visible')));
    assert.deepEqual(await colors(), [white, 'rgb(34, 68, 102)']);
    await theme('#00CDAB', '#FFFFFF', auto ? '#000000' : '#FFFFFF');
    assert.deepEqual(await colors(), [auto ? black : white, accent]);
    await link.blur();
    assert.deepEqual(await colors(), [auto ? black : accent, clear]);
    await status(!auto, camera);
    assert.deepEqual(await colors(), [auto ? accent : black, clear]);
    await status(auto, camera);
    await link.hover();
    await page.mouse.down();
    assert(await link.evaluate(a => a.matches(':active')));
    assert.deepEqual(await colors(), [auto ? black : white, accent]);
    await page.mouse.move(0, 0);
    await page.mouse.up();
    await link.blur();
    await theme('#111111', '#000000', '#FFFFFF');
    assert.deepEqual(await colors(), [auto ? white : 'rgb(17, 17, 17)', clear]);
    await theme('#224466', '#FFFFFF', '#FFFFFF');
    assert.deepEqual(await colors(), ['rgb(34, 68, 102)', clear]);
    await theme('#00CDAB', '#FFFFFF', '');
    await link.focus();
    assert.deepEqual(await colors(), [auto ? black : accent, clear]);
    await link.blur();
    await theme('', '#FFFFFF', '');
    assert.deepEqual(await colors(), ['rgb(18, 52, 86)', 'rgb(238, 238, 238)']);

    const invalid = '<div data-clip-color="red" data-clip-background="url(unsafe)"><style>a{color:red}</style>'
        + '<article><a href="javascript:void(0)">Bad</a></article>' + clip + '</div>';
    await status(auto, invalid);
    assert.equal(await page.locator('#alert-list a').count(), 1);
    assert.equal(await page.locator('#alert-list style').count(), 0);
    assert.deepEqual(await colors(), ['rgb(16, 17, 18)', clear]);
    await page.evaluate(markup => {
        renderAlerts(markup);
        const area = document.getElementById('layout');
        area.scrollTop = 0;
        window.wheelCount = 0;
        area.addEventListener('wheel', () => window.wheelCount++);
    }, clip.repeat(12));
    await link.hover();
    await page.mouse.wheel(0, 220);
    await page.waitForFunction(() => window.wheelCount && document.getElementById('layout').scrollTop > 0);
    await page.mouse.wheel(0, -600);
    await page.waitForFunction(() => window.wheelCount >= 2 && document.getElementById('layout').scrollTop === 0);
}

(async () => {
    const browser = await chromium.launch();
    try {
        for (const ipsView of [false, true]) {
            for (const auto of [false, true]) {
                const page = await browser.newPage({ viewport: { width: 900, height: 420 } });
                page.setDefaultTimeout(3000);
                const errors = [];
                page.on('pageerror', e => errors.push(e.message));
                await page.route('**/*', route => route.abort());
                await exercise(page, ipsView, auto);
                assert.deepEqual(errors, []);
                await page.close();
            }
        }
        console.log('Clip link colors, focus, activation, safe rendering and scrolling passed for both outputs.');
    } finally {
        await browser.close();
    }
})();
