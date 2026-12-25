import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename } from "node:path";
import { build, transform } from "esbuild";
import { parse } from "acorn";

const read = path => readFileSync(path, "utf8").replace(/\r\n?/g, "\n");
const source = JSON.parse(read("node_modules/marked/lib/marked.umd.js.map"));
const files = new Map(source.sources.map((path, i) => [basename(path), source.sourcesContent[i]]));
const marked = await build({
    entryPoints: ["marked.ts"],
    plugins: [{
        name: "marked-sources",
        setup(builder) {
            builder.onResolve({ filter: /\.ts$/ }, args => ({ path: basename(args.path), namespace: "marked" }));
            builder.onLoad({ filter: /.*/, namespace: "marked" }, args => ({ contents: files.get(args.path), loader: "ts" }));
        }
    }],
    format: "iife",
    globalName: "marked",
    bundle: true,
    write: false,
    minify: false,
    target: "es2022",
    legalComments: "none"
});
const dependencies = await transform(marked.outputFiles[0].text + "\n" + read("node_modules/dompurify/dist/purify.js"), {
    legalComments: "none", ignoreAnnotations: true, minify: false, charset: "utf8", target: "es2022"
});
const licenses = [
    "Marked 18.4.4 · MIT · https://github.com/markedjs/marked",
    "Compiled from the TypeScript sources in the published Marked package.",
    read("node_modules/marked/LICENSE"),
    "DOMPurify 3.5.2 · Copyright Cure53 and other contributors · https://github.com/cure53/DOMPurify",
    "Distributed under Apache-2.0. Bundled and reformatted; comments removed from the JavaScript distribution.",
    read("node_modules/dompurify/LICENSE")
].map(text => text.trimEnd()).join("\n\n") + "\n";
const comments = [];
parse(dependencies.code, { ecmaVersion: "latest", onComment: comments });
let offset = 0, code = "";
for (const comment of comments) {
    code += dependencies.code.slice(offset, comment.start) + (comment.type === "Line" ? "" : " ");
    offset = comment.end;
}
code = (code + dependencies.code.slice(offset)).replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n");
writeFileSync("static/markdown.js", code);
writeFileSync("static/THIRD-PARTY.txt", licenses);

const scripts = [];
const cspHash = content => `'sha256-${createHash("sha256").update(content).digest("base64")}'`;
const css = "\n" + read("static/nguyenparis.css");
if (/<\/style/i.test(css)) throw new Error("Invalid inline stylesheet");
const standalone = read("index.html")
    .replace('<link rel="stylesheet" href="static/nguyenparis.css">', () => `<style>${css}</style>`)
    .replace("style-src 'self'", () => `style-src ${cspHash(css)}`)
    .replace(/<script src="(static\/[a-z-]+\.js)"><\/script>/g, (_, path) => {
        const code = "\n" + read(path);
        if (/<\/script/i.test(code)) throw new Error(`Invalid inline script: ${path}`);
        scripts.push(cspHash(code));
        return `<script>${code}</script>`;
    })
    .replace("script-src 'self'", () => `script-src ${scripts.join(" ")}`)
    .replace(/\n<\/body>\s*<\/html>\s*$/, () => `\n<pre hidden id="third-party-licenses">${licenses.replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</pre>\n</body>\n</html>\n`);
if (scripts.length !== 3 || !standalone.includes(`<style>${css}</style>`) || !standalone.includes('id="third-party-licenses"')) {
    throw new Error("Incomplete standalone document");
}
writeFileSync("NguyenParis.html", standalone);
