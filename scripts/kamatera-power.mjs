const VALID_POWER_STATES = new Set(["on", "off"]);

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}

async function main() {
  const power = normalizePower(process.argv[2] ?? process.env.KAMATERA_POWER);
  const serverId = requiredEnv("KAMATERA_SERVER_ID");
  const dryRun = parseBoolean(process.env.DRY_RUN);

  if (dryRun) {
    console.log(`[dry-run] Would set Kamatera server ${serverId} power to ${power}.`);
    return;
  }

  const clientId = requiredEnv("KAMATERA_CLIENT_ID");
  const clientSecret = requiredEnv("KAMATERA_CLIENT_SECRET");
  const apiBaseUrl = trimTrailingSlashes(
    process.env.KAMATERA_API_BASE_URL ?? "https://console.kamatera.com",
  );
  const requestTimeoutMs = parseTimeout(process.env.KAMATERA_REQUEST_TIMEOUT_MS);
  const endpoint = `${apiBaseUrl}/service/server/${encodeURIComponent(serverId)}/power`;

  const response = await fetch(endpoint, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      AuthClientId: clientId,
      AuthSecret: clientSecret,
    },
    body: JSON.stringify({ power }),
    signal: AbortSignal.timeout(requestTimeoutMs),
  });

  const responseBody = await readResponseBody(response);

  if (!response.ok) {
    throw new Error(
      `Kamatera API returned HTTP ${response.status} ${response.statusText}: ${formatResponseBody(responseBody)}`,
    );
  }

  console.log(`Kamatera server ${serverId} power set to ${power}.`);
  if (responseBody !== undefined) {
    console.log(formatResponseBody(responseBody));
  }
}

function normalizePower(value) {
  if (!value) {
    throw new Error("Set KAMATERA_POWER to 'on' or 'off', or pass it as the first argument.");
  }

  const normalized = value.toLowerCase();
  if (!VALID_POWER_STATES.has(normalized)) {
    throw new Error(`Invalid power state '${value}'. Expected 'on' or 'off'.`);
  }

  return normalized;
}

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function trimTrailingSlashes(value) {
  return value.replace(/\/+$/, "");
}

function parseTimeout(value) {
  if (!value) {
    return 30_000;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("KAMATERA_REQUEST_TIMEOUT_MS must be a positive integer.");
  }

  return parsed;
}

function parseBoolean(value) {
  return ["1", "true", "yes"].includes((value ?? "").toLowerCase());
}

async function readResponseBody(response) {
  const text = await response.text();
  if (!text) {
    return undefined;
  }

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function formatResponseBody(body) {
  return typeof body === "string" ? body : JSON.stringify(body);
}