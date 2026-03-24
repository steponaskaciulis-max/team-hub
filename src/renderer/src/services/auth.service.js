import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp, getDocs, query, limit } from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import { usersCol } from '../firebase/firestore'

export async function signUp(email, password, displayName) {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName })

  // First user to register becomes admin
  const existingUsers = await getDocs(query(usersCol, limit(1)))
  const role = existingUsers.empty ? 'admin' : 'member'

  const profile = {
    uid: cred.user.uid,
    email,
    displayName,
    role,
    department: '',
    jobTitle: '',
    phone: '',
    photoURL: '',
    bio: '',
    isOnline: true,
    lastSeen: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  }

  await setDoc(doc(db, 'users', cred.user.uid), profile)

  // Create default General room if first user
  if (existingUsers.empty) {
    const { roomsCol } = await import('../firebase/firestore')
    const { addDoc } = await import('firebase/firestore')
    await addDoc(roomsCol, {
      name: 'General',
      description: 'General discussion for the whole team',
      type: 'channel',
      memberIds: [cred.user.uid],
      createdBy: cred.user.uid,
      lastMessageAt: serverTimestamp(),
      lastMessagePreview: '',
      createdAt: serverTimestamp()
    })
  }

  return { user: cred.user, profile }
}

export async function signIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  // Update online status
  await setDoc(
    doc(db, 'users', cred.user.uid),
    { isOnline: true, lastSeen: serverTimestamp() },
    { merge: true }
  )
  return cred.user
}

export async function signOut() {
  if (auth.currentUser) {
    await setDoc(
      doc(db, 'users', auth.currentUser.uid),
      { isOnline: false, lastSeen: serverTimestamp() },
      { merge: true }
    )
  }
  return firebaseSignOut(auth)
}
