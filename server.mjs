import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname);
const PORT = Number(process.env.PORT) || 8080;

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8"
};

const BLOCKED_FILES = new Set([
    "server.mjs",
    "package.json",
    "package-lock.json",
    "DESIGN.md"
]);

function resolveSafePath(urlPathname) {
    let decoded;
    try {
        decoded = decodeURIComponent(urlPathname);
    } catch {
        return null;
    }

    const clean = decoded.replace(/^\/+/, "");
    const rel = clean === "" ? "index.html" : clean;

    // Block hidden files/folders (.git, .firebaserc, .gcloudignore, etc.) and internal server files
    const segments = rel.split("/").filter(Boolean);
    if (segments.some((seg) => seg.startsWith("."))) return null;
    if (segments.length === 1 && BLOCKED_FILES.has(segments[0])) return null;

    const candidate = path.resolve(ROOT, rel);
    if (!candidate.startsWith(ROOT + path.sep) && candidate !== ROOT) {
        return null;
    }

    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
        const indexCandidate = path.join(candidate, "index.html");
        if (fs.existsSync(indexCandidate) && fs.statSync(indexCandidate).isFile()) {
            return indexCandidate;
        }
        return null;
    }

    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
    }

    return null;
}

const server = http.createServer((req, res) => {
    const method = req.method || "GET";
    if (method !== "GET" && method !== "HEAD") {
        res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Method Not Allowed");
        return;
    }

    const parsedUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

    // Normalize /admin -> /admin/ so relative assets resolve properly
    if (parsedUrl.pathname === "/admin") {
        res.writeHead(301, { Location: "/admin/" });
        res.end();
        return;
    }

    const filePath = resolveSafePath(parsedUrl.pathname);
    if (!filePath) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
    }

    const stat = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const isMedia = ext === ".mp4" || ext === ".webm" || ext === ".png" || ext === ".jpg" || ext === ".webp";
    const cacheControl = isMedia ? "public, max-age=86400" : "public, max-age=300";

    const baseHeaders = {
        "Content-Type": contentType,
        "Accept-Ranges": "bytes",
        "Cache-Control": cacheControl,
        "X-Content-Type-Options": "nosniff"
    };

    const range = req.headers.range;
    if (range && method === "GET") {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match) {
            res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
            res.end();
            return;
        }
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), stat.size - 1) : stat.size - 1;

        if (start >= stat.size || start > end) {
            res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
            res.end();
            return;
        }

        res.writeHead(206, {
            ...baseHeaders,
            "Content-Range": `bytes ${start}-${end}/${stat.size}`,
            "Content-Length": end - start + 1
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
    }

    res.writeHead(200, {
        ...baseHeaders,
        "Content-Length": stat.size
    });

    if (method === "HEAD") {
        res.end();
        return;
    }

    fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`WLab landing server listening on port ${PORT}`);
});
