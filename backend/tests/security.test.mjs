import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import test from "node:test";

const runNode = promisify(execFile);

const scenario = `
  import { once } from 'node:events';
  import { request } from 'node:http';
  import bcrypt from 'bcrypt';

  const { app } = await import('./server.ts');
  const { db } = await import('./src/prisma/db.ts');
  const user = {
    id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', name: 'Security Test',
    email: 'security@example.com', passwordHash: 'mock-hash', role: 'user', attributes: {},
  };
  db.user.findUnique = async ({ where }) => where.id === user.id || where.email === user.email ? user : null;
  bcrypt.compare = async (password, hash) => password === 'test-password' && hash === user.passwordHash;

  let cookieOptions;
  const originalJson = app.response.json;
  app.response.json = function (body) {
    if (this.req.path === '/api/login') {
      const cookie = this.req.session.cookie;
      cookieOptions = { secure: cookie.secure, httpOnly: cookie.httpOnly, sameSite: cookie.sameSite, path: cookie.path };
    }
    return originalJson.call(this, body);
  };

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  function call(path, { method = 'GET', headers = {}, body } = {}) {
    return new Promise((resolve, reject) => {
      const req = request({ hostname: '127.0.0.1', port, path, method, headers, agent: false }, (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('error', reject);
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(Buffer.concat(chunks).toString()) }));
      });
      req.on('error', reject);
      req.end(body);
    });
  }

  try {
    const health = await call('/api/health', { headers: { Origin: 'http://localhost:5173' } });
    const login = await call('/api/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173' },
      body: JSON.stringify({ email: user.email, password: 'test-password' }),
    });
    const sessionCookie = login.headers['set-cookie']?.[0]?.split(';')[0];
    const headers = sessionCookie ? { Cookie: sessionCookie } : {};
    const me = await call('/api/me', { headers });
    const logout = await call('/api/logout', { method: 'POST', headers });
    const afterLogout = await call('/api/me', { headers });
    console.log(JSON.stringify({ health, login, cookieOptions, me, logout, afterLogout, trustProxy: app.get('trust proxy') }));
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
`;

async function runScenario(nodeEnv) {
  const { stdout } = await runNode(process.execPath, ["--import", "tsx", "--input-type=module", "--eval", scenario], {
    cwd: new URL("..", import.meta.url),
    env: {
      ...process.env,
      NODE_ENV: nodeEnv,
      DATABASE_URL: "postgresql://unused:unused@127.0.0.1:1/unused",
      SESSION_SECRET: "security-test-secret-not-used-by-the-application",
    },
    timeout: 20000,
  });
  return JSON.parse(stdout.trim());
}

let development;
const developmentScenario = () => development ??= runScenario("development");

test("real HTTP responses hide Express identification and preserve credentialed local CORS", async () => {
  const { health, login, trustProxy } = await developmentScenario();
  assert.equal(health.status, 200);
  assert.equal(health.headers["x-powered-by"], undefined);
  assert.equal(login.headers["x-powered-by"], undefined);
  assert.equal(health.headers["access-control-allow-origin"], "http://localhost:5173");
  assert.equal(health.headers["access-control-allow-credentials"], "true");
  assert.equal(health.headers["set-cookie"], undefined);
  assert.equal(trustProxy, false);
});

test("HTTP development login, authenticated requests, and logout retain working session cookies", async () => {
  const { login, cookieOptions, me, logout, afterLogout } = await developmentScenario();
  assert.equal(login.status, 200);
  assert.deepEqual(cookieOptions, { secure: false, httpOnly: true, sameSite: "lax", path: "/" });
  const cookie = login.headers["set-cookie"][0];
  assert.match(cookie, /^connect\.sid=/);
  assert.match(cookie, /; HttpOnly/i);
  assert.match(cookie, /; SameSite=Lax/i);
  assert.doesNotMatch(cookie, /; Secure/i);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, "security@example.com");
  assert.equal(logout.status, 200);
  assert.match(logout.headers["set-cookie"][0], /^connect\.sid=;/);
  assert.equal(afterLogout.status, 401);
});

test("the default non-production environment also allows local HTTP sessions", async () => {
  const { login, cookieOptions, me, afterLogout } = await runScenario("");
  assert.equal(cookieOptions.secure, false);
  assert.ok(login.headers["set-cookie"]);
  assert.equal(me.status, 200);
  assert.equal(afterLogout.status, 401);
});

test("production sessions require Secure cookies and never issue them over plain HTTP", async () => {
  const { login, cookieOptions, me, health, trustProxy } = await runScenario("production");
  assert.equal(cookieOptions.secure, true);
  assert.equal(cookieOptions.httpOnly, true);
  assert.equal(cookieOptions.sameSite, "lax");
  assert.equal(login.status, 200);
  assert.equal(login.headers["set-cookie"], undefined);
  assert.equal(me.status, 401);
  assert.equal(health.headers["x-powered-by"], undefined);
  assert.equal(trustProxy, false);
});
