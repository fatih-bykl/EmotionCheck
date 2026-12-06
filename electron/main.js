import { app, BrowserWindow, ipcMain, screen } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;

  mainWindow = new BrowserWindow({
    width: Math.min(1280, width - 40),
    height: Math.min(880, height - 40),
    minWidth: 420,
    minHeight: 600,
    title: 'EmotionCheck - Duygusal Ton & İletişim Filtresi',
    icon: path.join(__dirname, '../public/favicon.svg'),
    backgroundColor: '#090d16',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const isDev = process.env.NODE_ENV !== 'production' && !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Handle widget toggle
  ipcMain.on('toggle-widget-mode', (event, isWidget) => {
    if (isWidget) {
      mainWindow.setSize(440, 720);
      mainWindow.setAlwaysOnTop(true, 'floating');
      const { width: scrW, height: scrH } = screen.getPrimaryDisplay().workAreaSize;
      mainWindow.setPosition(scrW - 460, scrH - 740);
    } else {
      mainWindow.setSize(1240, 840);
      mainWindow.setAlwaysOnTop(false);
      mainWindow.center();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
