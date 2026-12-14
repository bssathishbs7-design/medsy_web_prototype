import https from "https";
import http from "http";
import fs from "fs";
import path from "path";
import originalFetch from "node-fetch";

const certPath = path.join(process.cwd(), "certs", "medsy_ai.crt");

const httpsAgent = new https.Agent({
  ca: fs.readFileSync(certPath),
  rejectUnauthorized: false,
});

const httpAgent = new http.Agent();

globalThis.fetch = async function (url, options = {}) {
  const isServer = typeof window === "undefined";

  let agent;

  if (isServer) {
    if (url.startsWith("https://")) {
      agent = httpsAgent;
    } else if (url.startsWith("http://")) {
      agent = httpAgent;
    }
  }

  const updatedOptions = {
    ...options,
    agent,
    headers: {
      ...(options.headers || {}),
    },
  };

  return originalFetch(url, updatedOptions);
};
