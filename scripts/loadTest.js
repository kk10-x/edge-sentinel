/**
 * Sends a burst of requests to the local /login endpoint so the dashboard
 * has something to react to. A handful of "attacker" fingerprints hammer
 * the endpoint past the block threshold; a few "normal" clients stay under it.
 */
const TARGET = process.env.TARGET_URL || "http://localhost:4000/login";

const ATTACKERS = ["10.0.0.1", "10.0.0.2"];
const NORMAL_USERS = ["192.168.1.10", "192.168.1.11", "192.168.1.12"];

async function fire(ip, userAgent) {
  try {
    await fetch(TARGET, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-For": ip, "User-Agent": userAgent },
      body: JSON.stringify({ username: "demo", password: "demo" }),
    });
  } catch (err) {
    console.error("request failed:", err.message);
  }
}

async function run() {
  console.log(`Load-testing ${TARGET} for 30s...`);
  const start = Date.now();

  while (Date.now() - start < 30_000) {
    for (const ip of ATTACKERS) {
      fire(ip, "AttackBot/1.0");
    }
    for (const ip of NORMAL_USERS) {
      if (Math.random() < 0.3) fire(ip, "Mozilla/5.0 (demo normal user)");
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  console.log("Done.");
}

run();
