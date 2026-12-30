'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('programm', { beenden: fragen => ipcRenderer.send('beenden', !!fragen), vollbild: () => ipcRenderer.send('vollbild') });
