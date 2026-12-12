const { app, BrowserWindow, ipcMain, shell } = require("electron");
const { spawn, execFileSync } = require("child_process");
const path = require("path");

// Let Chromium's Web Speech API use speech-dispatcher on Linux (fallback voice path)
app.commandLine.appendSwitch("enable-speech-dispatcher");

// ---------- Text-to-speech (native Linux engines) ----------
function has(cmd) {
  try { execFileSync("sh", ["-c", `command -v ${cmd}`], { stdio: "ignore" }); return true; }
  catch { return false; }
}
const ENGINES = ["espeak-ng", "spd-say", "espeak"].filter(has);
let current = null;

function stopSpeech() {
  if (current) { try { current.kill("SIGKILL"); } catch {} current = null; }
  if (ENGINES.includes("spd-say")) { try { spawn("spd-say", ["-S"], { stdio: "ignore" }); } catch {} }
}

function speak(text, rate = 1, engine = "auto", sender) {
  stopSpeech();
  const eng = engine === "auto" ? ENGINES[0] : engine;
  if (!eng || !ENGINES.includes(eng)) return false;
  let proc;
  if (eng === "espeak-ng" || eng === "espeak") {
    const wpm = Math.round(165 * rate);
    proc = spawn(eng, ["-v", "en-us", "-s", String(wpm), "--stdin"], { stdio: ["pipe", "ignore", "ignore"] });
    proc.stdin.end(text);
  } else {
    const r = Math.max(-100, Math.min(100, Math.round((rate - 1) * 100)));
    proc = spawn("spd-say", ["-w", "-r", String(r), "-l", "en", "--", text], { stdio: "ignore" });
  }
  current = proc;
  proc.on("exit", () => {
    if (current === proc) { current = null; if (sender && !sender.isDestroyed()) sender.send("tts-ended"); }
  });
  proc.on("error", () => { if (current === proc) current = null; });
  return true;
}

ipcMain.handle("tts-engines", () => ENGINES);
ipcMain.handle("tts-speak", (e, { text, rate, engine }) => speak(text, rate, engine, e.sender));
ipcMain.handle("tts-stop", () => { stopSpeech(); return true; });
ipcMain.handle("open-external", (e, url) => {
  if (/^https:\/\//.test(url)) shell.openExternal(url);
});

// ---------- Window ----------
function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 420,
    minHeight: 600,
    backgroundColor: "#0b1120",
    title: "SecureTest – D385",
    icon: path.join(__dirname, "build", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.loadFile(path.join(__dirname, "src", "index.html"));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => { stopSpeech(); app.quit(); });
