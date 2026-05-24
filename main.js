const { app, BrowserWindow, Menu, Tray, ipcMain } = require('electron');
const path = require('path');

let win;
let tray;
let alwaysOnTop = false;

// When packaged, icon lives in resources/ outside the asar
const iconPath = app.isPackaged
  ? path.join(process.resourcesPath, 'icon.ico')
  : path.join(__dirname, 'build', 'icon.ico');

function createWindow() {
  win = new BrowserWindow({
    width: 1000,
    height: 600,
    minWidth: 400,
    minHeight: 240,
    frame: false,
    fullscreen: true,
    backgroundColor: '#000',
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    },
  });
  win.loadFile('index.html');

  win.on('close', (e) => {
    e.preventDefault();
    win.hide();
  });
}

function buildTrayMenu() {
  return Menu.buildFromTemplate([
    { label: '显示窗口', click: () => win?.show() },
    {
      label: '置顶显示',
      type: 'checkbox',
      checked: alwaysOnTop,
      click(item) {
        alwaysOnTop = item.checked;
        win?.setAlwaysOnTop(alwaysOnTop);
      },
    },
    { type: 'separator' },
    { label: '退出 DarkTime', click: () => app.exit(0) },
  ]);
}

app.whenReady().then(() => {
  createWindow();

  tray = new Tray(iconPath);
  tray.setToolTip('DarkTime');
  tray.setContextMenu(buildTrayMenu());
  tray.on('click', () => {
    win?.isVisible() ? win.focus() : win?.show();
  });
});

app.on('window-all-closed', () => { /* stay in tray */ });

ipcMain.on('quit-app', () => app.exit(0));

ipcMain.on('show-menu', (e) => {
  Menu.buildFromTemplate([
    {
      label: alwaysOnTop ? '取消置顶 ✓' : '置顶显示',
      click() {
        alwaysOnTop = !alwaysOnTop;
        win?.setAlwaysOnTop(alwaysOnTop);
        tray.setContextMenu(buildTrayMenu());
      },
    },
    { label: '最小化', click: () => win?.minimize() },
    { type: 'separator' },
    { label: '退出', click: () => app.exit(0) },
  ]).popup({ window: BrowserWindow.fromWebContents(e.sender) });
});
