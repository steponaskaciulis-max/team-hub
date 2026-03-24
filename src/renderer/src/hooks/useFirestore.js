import { useEffect, useRef, useState } from 'react'
import { onSnapshot } from 'firebase/firestore'

export function useFirestoreQuery(queryRef) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const unsubRef = useRef(null)

  useEffect(() => {
    if (!queryRef) {
      setLoading(false)
      return
    }

    // Unsubscribe previous listener if query changed
    if (unsubRef.current) {
      unsubRef.current()
    }

    setLoading(true)

    unsubRef.current = onSnapshot(
      queryRef,
      { includeMetadataChanges: false },
      (snap) => {
        setData(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error('Firestore query error:', err)
        setError(err)
        setLoading(false)
      }
    )

    return () => {
      if (unsubRef.current) unsubRef.current()
    }
  }, [queryRef])

  return { data, loading, error }
}

export function useFirestoreDoc(docRef) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!docRef) {
      setLoading(false)
      return
    }
    const unsub = onSnapshot(
      docRef,
      { includeMetadataChanges: false },
      (snap) => {
        setData(snap.exists() ? { id: snap.id, ...snap.data() } : null)
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      }
    )
    return unsub
  }, [docRef])

  return { data, loading, error }
}
