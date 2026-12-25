import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const read = path => readFileSync(path, "utf8").replace(/\r\n?/g, "\n");
const standalone = read("NguyenParis.html");

test("Bản HTML độc lập chứa đúng CSS, JavaScript, CSP và giấy phép", () => {
    const csp = standalone.match(/Content-Security-Policy" content="([^"]+)"/)[1];
    const blocks = [...standalone.matchAll(/<(script|style)>([\s\S]*?)<\/\1>/g)];
    const paths = ["static/nguyenparis.css", "static/markdown.js", "static/np-core.js", "static/nguyenparis.js"];
    assert.equal(blocks.length, paths.length);
    blocks.forEach(([, tag, content], i) => {
        assert.ok(content === "\n" + read(paths[i]), `Cần chạy lại npm run build sau khi sửa ${paths[i]}`);
        const directive = csp.split(";").map(part => part.trim()).find(part => part.startsWith(`${tag}-src `));
        assert.ok(directive.includes(`'sha256-${createHash("sha256").update(content).digest("base64")}'`));
    });
    assert.ok(standalone.includes('id="third-party-licenses"'));
    assert.ok(!/<(?:script\s+src|link\s+rel="stylesheet")/i.test(standalone));
});

for (const [page, app] of [["index.html", "static/nguyenparis.js"], ["templates/index.html", "static/server-chat.js"]]) {
    test(`${page}: không trùng ID, đủ tài nguyên và liên kết điều khiển`, () => {
        const html = read(page);
        const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
        const unique = new Set(ids);
        assert.equal(ids.length, unique.size);
        for (const [, id] of html.matchAll(/(?:for|aria-controls|aria-labelledby|aria-describedby)="([^"]+)"/g)) assert.ok(unique.has(id), id);
        for (const [, id] of (read(app) + read("static/np-core.js")).matchAll(/(?:\$|document\.getElementById)\("([^"]+)"\)/g)) assert.ok(unique.has(id), id);
        for (const [, path] of html.matchAll(/(?:src|href)="\/?(static\/[^"?]+)"/g)) assert.ok(read(path).length > 0, path);
        assert.doesNotMatch(html, /\son\w+\s*=|\sstyle=|unsafe-inline/i);
        assert.match(html, /<html lang="vi"/);
    });
}
