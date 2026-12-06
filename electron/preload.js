const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  toggleWidgetMode: (isWidget) => ipcRenderer.send('toggle-widget-mode', isWidget),
  isElectron: true,
  platform: process.platform,
});
