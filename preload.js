const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('dt', {
  showMenu: () => ipcRenderer.send('show-menu'),
  quit:     () => ipcRenderer.send('quit-app'),
});
