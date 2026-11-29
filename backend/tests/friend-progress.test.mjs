import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";

process.env.DATABASE_URL ??= "postgresql://unused:unused@localhost:5432/unused";
const { app } = await import("../server.ts");
const { db } = await import("../src/prisma/db.ts");

const userId = "10000000-0000-0000-0000-000000000001";
const friendId = "10000000-0000-0000-0000-000000000002";
const strangerId = "10000000-0000-0000-0000-000000000003";
const originals = {
  friendFindFirst: db.friendRequest.findFirst,
  userFindUnique: db.user.findUnique,
  projectFindMany: db.project.findMany,
};

beforeEach(() => {
  // userId and friendId are friends; strangerId is not.
  db.friendRequest.findFirst = mock.fn(async ({ where }) => {
    const isFriend = where.OR.some((pair) =>
      (pair.senderId === userId && pair.receiverId === friendId) ||
      (pair.senderId === friendId && pair.receiverId === userId));
    return where.status === "accepted" && isFriend ? { id: "friendship" } : null;
  });
  db.user.findUnique = mock.fn(async ({ where }) =>
    where.id === friendId ? { id: friendId, name: "Jonathan", email: "jonathan@example.com" } : null);
  db.project.findMany = mock.fn(async () => [
    {
      id: "project-1", name: "Study group", goal: "Pass the final", targetDate: null,
      tasks: [{ completedAt: new Date() }, { completedAt: null }, { completedAt: new Date() }],
    },
    { id: "project-2", name: "Gym", goal: "", targetDate: null, tasks: [] },
  ]);
});

afterEach(() => {
  db.friendRequest.findFirst = originals.friendFindFirst;
  db.user.findUnique = originals.userFindUnique;
  db.project.findMany = originals.projectFindMany;
});

async function request(id, sessionUserId = userId) {
  const route = app.router.stack.find((layer) => layer.route?.path === "/api/friends/:id/progress").route;
  const response = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
  };
  await route.stack[0].handle({ session: { userId: sessionUserId }, params: { id } }, response);
  return response;
}

test("you have to be logged in to see friend progress", async () => {
  assert.equal((await request(friendId, null)).statusCode, 401);
  assert.equal(db.friendRequest.findFirst.mock.callCount(), 0);
});

test("a bad friend ID returns not found", async () => {
  assert.equal((await request("not-a-uuid")).statusCode, 404);
  assert.equal(db.friendRequest.findFirst.mock.callCount(), 0);
});

test("you can't see progress for someone who isn't your friend", async () => {
  const response = await request(strangerId);
  assert.equal(response.statusCode, 404);
  assert.equal(db.project.findMany.mock.callCount(), 0);
});

test("a friend's projects come back with completed and total task counts", async () => {
  const response = await request(friendId);
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.friend, { id: friendId, name: "Jonathan", email: "jonathan@example.com" });
  assert.deepEqual(response.body.projects, [
    { id: "project-1", name: "Study group", goal: "Pass the final", targetDate: null, totalTasks: 3, completedTasks: 2 },
    { id: "project-2", name: "Gym", goal: "", targetDate: null, totalTasks: 0, completedTasks: 0 },
  ]);
  assert.deepEqual(db.project.findMany.mock.calls[0].arguments[0].where, { ownerId: friendId });
});

test("friend progress errors don't show database details", async (context) => {
  context.mock.method(console, "error", () => {});
  db.project.findMany = mock.fn(async () => { throw new Error("private database details"); });
  const response = await request(friendId);
  assert.equal(response.statusCode, 500);
  assert.deepEqual(response.body, { message: "Unable to load friend progress" });
});
