const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  let mainWindow = null;

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1280,
      height: 820,
      minWidth: 900,
      minHeight: 620,
      backgroundColor: '#141614',
      title: 'Frontline 1916',
      icon: path.join(__dirname, 'icon.png'),
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      },
    });

    mainWindow.once('ready-to-show', () => {
      if (mainWindow) {
        mainWindow.show();
      }
    });

    // Open any external links in the user's default browser instead of inside the app
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith('https://') || url.startsWith('http://')) {
        shell.openExternal(url).catch(() => {});
      }
      return { action: 'deny' };
    });

    mainWindow.webContents.on('will-navigate', (event, url) => {
      if (!url.startsWith('file://')) {
        event.preventDefault();
        if (url.startsWith('https://') || url.startsWith('http://')) {
          shell.openExternal(url).catch(() => {});
        }
      }
    });

    const entryFile = path.join(__dirname, '..', 'dist', 'index.html');
    mainWindow.loadFile(entryFile);

    mainWindow.on('closed', () => {
      mainWindow = null;
    });
  }

  function setupMenu() {
    const template = [
      {
        label: 'Game',
        submenu: [
          { role: 'reload', label: 'Restart Game' },
          { type: 'separator' },
          { role: 'togglefullscreen', label: 'Toggle Fullscreen' },
          { type: 'separator' },
          { role: 'quit', label: 'Exit Frontline 1916' },
        ],
      },
      {
        label: 'View',
        submenu: [
          { role: 'resetZoom' },
          { role: 'zoomIn' },
          { role: 'zoomOut' },
          { type: 'separator' },
          { role: 'toggleDevTools' },
        ],
      },
    ];
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    setupMenu();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
