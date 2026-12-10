// A local SMTP server for smoke runs. It accepts every message and appends each
// envelope to a JSON-lines file, so tests can see who the server actually mailed.
// Nothing leaves the machine.
//
// Usage: node scripts/smoke/smtp-sink.mjs <port> <log-file>
// Start the site with SMTP_HOST=127.0.0.1 SMTP_PORT=<port> (any SMTP_USER and
// SMTP_PASS), and run the smoke tests with SMOKE_SMTP_LOG=<log-file>.
import { createServer } from "node:net";
import { appendFileSync, writeFileSync } from "node:fs";

const [port, logFile] = process.argv.slice(2);
if (!port || !logFile) {
  console.error("usage: smtp-sink.mjs <port> <log-file>");
  process.exit(2);
}
writeFileSync(logFile, "");

// Header values arrive as RFC 2047 encoded words (=?UTF-8?Q?...?= or ?B?).
const decodeWords = (value) =>
  value
    .replace(/\?=\s+=\?/g, "?==?")
    .replace(/=\?([^?]+)\?([QB])\?([^?]*)\?=/gi, (_match, _charset, encoding, text) =>
      encoding.toUpperCase() === "B"
        ? Buffer.from(text, "base64").toString("utf8")
        : Buffer.from(
            text.replace(/_/g, " ").replace(/=([0-9A-F]{2})/gi, (_m, hex) => String.fromCharCode(parseInt(hex, 16))),
            "latin1"
          ).toString("utf8")
    );

const address = (line) => line.slice(line.indexOf(":") + 1).trim().replace(/^<|>$/g, "");

createServer((socket) => {
  let buffer = "";
  let inData = false;
  let authStep = 0;
  let envelope = { from: "", to: [] };
  const reply = (line) => socket.write(`${line}\r\n`);

  reply("220 smoke-sink ESMTP");
  socket.on("data", (chunk) => {
    buffer += chunk.toString("utf8");
    for (;;) {
      if (inData) {
        const end = buffer.indexOf("\r\n.\r\n");
        if (end < 0) return;
        const message = buffer.slice(0, end);
        buffer = buffer.slice(end + 5);
        inData = false;
        const headers = message.split("\r\n\r\n")[0].replace(/\r\n[ \t]+/g, " ");
        const subject = decodeWords(/^Subject: (.*)$/m.exec(headers)?.[1] ?? "");
        appendFileSync(logFile, JSON.stringify({ ...envelope, subject }) + "\n");
        envelope = { from: "", to: [] };
        reply("250 queued");
        continue;
      }
      const newline = buffer.indexOf("\r\n");
      if (newline < 0) return;
      const line = buffer.slice(0, newline);
      buffer = buffer.slice(newline + 2);
      const verb = line.split(" ")[0].toUpperCase();

      if (authStep === 1) { authStep = 2; reply("334 UGFzc3dvcmQ6"); continue; }
      if (authStep === 2) { authStep = 0; reply("235 ok"); continue; }

      if (verb === "EHLO") socket.write("250-smoke-sink\r\n250-AUTH PLAIN LOGIN\r\n250 8BITMIME\r\n");
      else if (verb === "AUTH" && /LOGIN/i.test(line)) { authStep = 1; reply("334 VXNlcm5hbWU6"); }
      else if (verb === "MAIL") { envelope.from = address(line.replace(/ SIZE=\d+| BODY=\S+/gi, "")); reply("250 ok"); }
      else if (verb === "RCPT") { envelope.to.push(address(line)); reply("250 ok"); }
      else if (verb === "DATA") { inData = true; reply("354 go ahead"); }
      else if (verb === "QUIT") { reply("221 bye"); socket.end(); }
      else reply("250 ok");
    }
  });
}).listen(Number(port), "127.0.0.1", () => console.log(`smtp sink on ${port}, logging to ${logFile}`));
