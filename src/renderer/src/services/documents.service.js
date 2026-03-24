import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject
} from 'firebase/storage'
import { addDoc, doc, deleteDoc, serverTimestamp } from 'firebase/firestore'
import { storage, auth } from '../firebase/config'
import { documentsCol } from '../firebase/firestore'

export function uploadDocument(file, projectId, onProgress) {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, `documents/${Date.now()}_${file.name}`)
    const task = uploadBytesResumable(storageRef, file)

    task.on(
      'state_changed',
      (snap) => {
        const pct = Math.round((snap.bytesTransferred / snap.totalBytes) * 100)
        onProgress?.(pct)
      },
      reject,
      async () => {
        try {
          const downloadURL = await getDownloadURL(task.snapshot.ref)
          const docRef = await addDoc(documentsCol, {
            name: file.name,
            description: '',
            storagePath: storageRef.fullPath,
            downloadURL,
            fileType: file.type,
            fileSize: file.size,
            uploadedBy: auth.currentUser?.uid,
            projectId: projectId || null,
            tags: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          })
          resolve({ id: docRef.id, downloadURL, name: file.name })
        } catch (err) {
          reject(err)
        }
      }
    )
  })
}

export async function deleteDocument(docId, storagePath) {
  await deleteDoc(doc(documentsCol, docId))
  if (storagePath) {
    try {
      await deleteObject(ref(storage, storagePath))
    } catch (e) {
      console.warn('Storage delete failed', e)
    }
  }
}
