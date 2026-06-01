import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const entry = path.join(cwd, "server", "index.js");
const dbPath = process.env.TEMP
  ? path.join(process.env.TEMP, "CampusMate", "campus-mate.sqlite")
  : path.join(cwd, "server", "data", "campus-mate.sqlite");
const base = "http://127.0.0.1:8787";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanDb() {
  if (existsSync(dbPath)) {
    rmSync(dbPath, { force: true });
  }
}

async function req(method, route, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base}${route}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}

  if (!res.ok) {
    throw new Error(`${method} ${route} failed: ${res.status} ${JSON.stringify(data)}`);
  }
  return data;
}

async function reqAllowError(method, route, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${base}${route}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  return {
    status: res.status,
    data
  };
}

async function loginWithOtp(email) {
  const otpResp = await req("POST", "/auth/request-otp", { email });
  const verifyResp = await req("POST", "/auth/verify-otp", { email, otp: otpResp.debugOtp });
  return verifyResp.accessToken;
}

async function waitHealth(timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const health = await req("GET", "/health");
      if (health?.status === "ok") return;
    } catch {}
    await sleep(250);
  }
  throw new Error("health timeout");
}

function startServer() {
  const child = spawn(process.execPath, [entry], {
    cwd,
    env: {
      ...process.env,
      NODE_ENV: "development",
      ENABLE_DEBUG_OTP: "true",
      ENABLE_DEMO_AUTH_TOOLS: "false",
      DB_FILE_PATH: dbPath
    },
    stdio: ["ignore", "pipe", "pipe"]
  });
  child.stdout.on("data", () => {});
  child.stderr.on("data", () => {});
  return child;
}

async function stopServer(child) {
  if (!child || child.killed) return;
  child.kill("SIGINT");
  await Promise.race([
    new Promise((resolve) => child.once("exit", resolve)),
    sleep(3000).then(() => {
      if (!child.killed) child.kill("SIGKILL");
    })
  ]);
}

async function runFlow() {
  const studentToken = await loginWithOtp("student.demo@g.ncu.edu.tw");
  const hostToken = await loginWithOtp("host.demo@g.ncu.edu.tw");
  const adminToken = await loginWithOtp("admin@g.ncu.edu.tw");

  const dashboard = await req("GET", "/admin/dashboard", undefined, adminToken);
  if (!dashboard?.users || !dashboard?.activities) {
    throw new Error("dashboard sections missing");
  }

  const createdActivity = await req(
    "POST",
    "/activities",
    {
      title: "Smoke Flow Activity",
      description: "Flow validation activity",
      category: "study",
      tags: ["smoke", "flow"],
      locationName: "Engineering Building",
      startAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      endAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
      minPeople: 2,
      maxPeople: 4,
      requireApproval: true
    },
    hostToken
  );
  const activityId = createdActivity?.activity?.id;
  if (!activityId) {
    throw new Error("smoke flow activity id missing");
  }

  const applyResp = await req(
    "POST",
    `/activities/${activityId}/applications`,
    { message: "I want to join" },
    studentToken
  );
  const applicationId = applyResp.application?.id;
  if (!applicationId) throw new Error("application id missing");

  const acceptResp = await req("POST", `/applications/${applicationId}/accept`, {}, hostToken);
  if (acceptResp.application?.status !== "ACCEPTED") throw new Error("application not accepted");

  const duplicateApply = await reqAllowError(
    "POST",
    `/activities/${activityId}/applications`,
    { message: "duplicate apply check" },
    studentToken
  );
  const duplicateApplyCodeOk =
    duplicateApply.status === 409 && duplicateApply.data?.error?.code === "APPLICATION_DUPLICATE";

  const rooms = await req("GET", "/chat/rooms", undefined, studentToken);
  if (!Array.isArray(rooms.items) || rooms.items.length < 1) throw new Error("no chat room");
  const roomId = rooms.items[0].id;
  await req("POST", `/chat/rooms/${roomId}/messages`, { content: "hello team" }, studentToken);

  await req(
    "POST",
    `/activities/${activityId}/complete`,
    { attended: true, ratings: [{ userId: "user_host_demo", positive: true }] },
    studentToken
  );
  const hostComplete = await req(
    "POST",
    `/activities/${activityId}/complete`,
    { attended: true, ratings: [{ userId: "user_student_demo", positive: true }] },
    hostToken
  );
  if (hostComplete.activityStatus !== "COMPLETED") throw new Error("activity not completed");

  const reportResp = await req(
    "POST",
    "/reports",
    {
      reportedUserId: "user_host_demo",
      activityId,
      type: "HARASSMENT",
      description: "smoke report",
      evidenceUrls: []
    },
    studentToken
  );
  const reportId = reportResp.report?.id;
  if (!reportId) throw new Error("report id missing");

  const resolveResp = await req(
    "POST",
    `/admin/reports/${reportId}/resolve`,
    { status: "ACCEPTED", adminNote: "resolved by smoke test" },
    adminToken
  );
  if (resolveResp.report?.status !== "ACCEPTED") throw new Error("report not resolved");

  return { activityId, applicationId, roomId, reportId, duplicateApplyCodeOk };
}

async function run() {
  cleanDb();
  let server = null;
  try {
    server = startServer();
    await waitHealth();

    const unauthMe = await reqAllowError("GET", "/me");
    if (unauthMe.status !== 401 || unauthMe.data?.error?.code !== "UNAUTHORIZED") {
      throw new Error(`unauthorized contract failed: ${JSON.stringify(unauthMe)}`);
    }

    const ids = await runFlow();
    await stopServer(server);
    server = null;

    server = startServer();
    await waitHealth();
    const studentToken = await loginWithOtp("student.demo@g.ncu.edu.tw");
    const hostToken = await loginWithOtp("host.demo@g.ncu.edu.tw");
    const adminToken = await loginWithOtp("admin@g.ncu.edu.tw");

    const appsAfter = await req("GET", `/activities/${ids.activityId}/applications`, undefined, hostToken);
    const targetApp = (appsAfter.items || []).find((x) => x.id === ids.applicationId);
    const activityAfter = await req("GET", `/activities/${ids.activityId}`, undefined, studentToken);
    const roomsAfter = await req("GET", "/chat/rooms", undefined, studentToken);
    const targetRoom = (roomsAfter.items || []).find((x) => x.id === ids.roomId);
    const reportsAfter = await req("GET", "/admin/reports", undefined, adminToken);
    const targetReport = (reportsAfter.items || []).find((x) => x.id === ids.reportId);
    const trustEvents = await req("GET", "/trust/events", undefined, studentToken);
    const invalidAvatar = await reqAllowError(
      "PUT",
      "/me/avatar",
      { faceId: "invalid_face" },
      studentToken
    );
    const invalidAvatarCodeOk =
      invalidAvatar.status === 400 && invalidAvatar.data?.error?.code === "AVATAR_ASSET_INVALID";

    const invalidProfilePatch = await reqAllowError(
      "PATCH",
      "/me/profile",
      { interests: "not-an-array" },
      studentToken
    );
    const invalidProfilePatchCodeOk =
      invalidProfilePatch.status === 400 && invalidProfilePatch.data?.error?.code === "BAD_REQUEST";

    const newActivityResp = await req(
      "POST",
      "/activities",
      {
        title: "Validation Activity",
        description: "For smoke validation checks",
        category: "study",
        tags: ["smoke", "validation"],
        locationName: "Library",
        startAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        endAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
        minPeople: 2,
        maxPeople: 5,
        requireApproval: true
      },
      hostToken
    );
    const validationActivityId = newActivityResp?.activity?.id;
    if (!validationActivityId) throw new Error("validation activity id missing");

    const invalidApplicationMessage = await reqAllowError(
      "POST",
      `/activities/${validationActivityId}/applications`,
      { message: "x".repeat(301) },
      studentToken
    );
    const invalidApplicationMessageCodeOk =
      invalidApplicationMessage.status === 400 &&
      invalidApplicationMessage.data?.error?.code === "BAD_REQUEST";

    const validationReportResp = await req(
      "POST",
      "/reports",
      {
        reportedUserId: "user_host_demo",
        activityId: validationActivityId,
        type: "SPAM",
        description: "validation report"
      },
      studentToken
    );
    const validationReportId = validationReportResp?.report?.id;
    if (!validationReportId) throw new Error("validation report id missing");

    const invalidReportResolve = await reqAllowError(
      "POST",
      `/admin/reports/${validationReportId}/resolve`,
      { status: "MAYBE", adminNote: "invalid status check" },
      adminToken
    );
    const invalidReportResolveCodeOk =
      invalidReportResolve.status === 400 && invalidReportResolve.data?.error?.code === "BAD_REQUEST";

    const nonParticipantCompletion = await reqAllowError(
      "POST",
      `/activities/${validationActivityId}/complete`,
      {
        attended: true,
        ratings: []
      },
      studentToken
    );
    const nonParticipantCompletionCodeOk =
      nonParticipantCompletion.status === 403 &&
      nonParticipantCompletion.data?.error?.code === "ACTIVITY_PARTICIPANT_REQUIRED";

    const summary = {
      applicationAcceptedPersisted: targetApp?.status === "ACCEPTED",
      duplicateApplyCodeOk: ids.duplicateApplyCodeOk,
      activityCompletedPersisted: activityAfter?.status === "COMPLETED",
      chatRoomArchivedPersisted: targetRoom?.status === "ARCHIVED",
      reportResolvedPersisted: targetReport?.status === "ACCEPTED",
      trustEventsAvailable: Array.isArray(trustEvents.items),
      unauthorizedErrorCodeOk: true,
      invalidAvatarErrorCodeOk: invalidAvatarCodeOk,
      invalidProfilePatchCodeOk,
      invalidApplicationMessageCodeOk,
      invalidReportResolveCodeOk,
      nonParticipantCompletionCodeOk
    };

    const allPassed = Object.values(summary).every(Boolean);
    if (!allPassed) {
      throw new Error(`smoke assertions failed: ${JSON.stringify(summary)}`);
    }
    console.log(JSON.stringify({ ok: true, summary }, null, 2));
  } finally {
    await stopServer(server);
  }
}

run().catch((error) => {
  console.error(error.stack ?? error.message ?? String(error));
  process.exitCode = 1;
});
