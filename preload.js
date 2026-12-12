const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("native", {
  ttsEngines: () => ipcRenderer.invoke("tts-engines"),
  speak: (text, rate, engine) => ipcRenderer.invoke("tts-speak", { text, rate, engine }),
  stop: () => ipcRenderer.invoke("tts-stop"),
  onEnded: (cb) => ipcRenderer.on("tts-ended", () => cb()),
  openExternal: (url) => ipcRenderer.invoke("open-external", url),
});
