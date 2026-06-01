import { $ } from "./dom.js";

export function createLogger() {
  const logOutput = $("#log-output");
  const adminOutput = $("#admin-output");

  function appendLog(message, payload = null) {
    const stamp = new Date().toLocaleTimeString("zh-TW", { hour12: false });
    let line = `[${stamp}] ${message}`;
    if (payload) {
      line += `\n${JSON.stringify(payload, null, 2)}`;
    }
    if (logOutput) {
      logOutput.textContent = `${line}\n\n${logOutput.textContent}`.trim();
      return;
    }
    console.log(line);
  }

  function setAdminOutput(payload) {
    if (!adminOutput) return;
    adminOutput.textContent = JSON.stringify(payload, null, 2);
  }

  return {
    appendLog,
    setAdminOutput
  };
}
