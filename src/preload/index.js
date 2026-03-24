import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', {
      showNotification: (title, body) =>
        ipcRenderer.invoke('notification:show', { title, body }),
      getVersion: () => ipcRenderer.invoke('app:version')
    })
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = {
    showNotification: (title, body) =>
      ipcRenderer.invoke('notification:show', { title, body }),
    getVersion: () => ipcRenderer.invoke('app:version')
  }
}
