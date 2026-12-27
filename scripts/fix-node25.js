// Node 25 removed SlowBuffer, which buffer-equal-constant-time (used by jsonwebtoken) still needs.
// There is no fixed release of that package, so `npm install` runs this to patch the one line. Safe to run again.
const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "..", "node_modules", "buffer-equal-constant-time", "index.js");
const before = "require('buffer').SlowBuffer;";

if (fs.existsSync(file)) {
    const code = fs.readFileSync(file, "utf8");
    if (code.includes(before)) fs.writeFileSync(file, code.replace(before, "require('buffer').SlowBuffer || Buffer;"));
}
