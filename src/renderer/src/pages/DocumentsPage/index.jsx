import { useState, useMemo, useRef } from 'react'
import { query, orderBy } from 'firebase/firestore'
import { Upload, Download, Trash2, FileText, Search, X } from 'lucide-react'
import { useFirestoreQuery } from '../../hooks/useFirestore'
import { documentsCol, usersCol } from '../../firebase/firestore'
import { useAuth } from '../../contexts/AuthContext'
import { uploadDocument, deleteDocument } from '../../services/documents.service'
import { getFileIcon, formatFileSize, formatDate, getInitials, getAvatarColor } from '../../utils/formatters'
import TopBar from '../../components/layout/TopBar'
import toast from 'react-hot-toast'

const ACCENT = '#10b981'
const CHARCOAL = '#f2f2f7'
const BG = '#242424'
const BORDER = '#3a3a3c'
const MUTED = '#8e8e93'
const DIM = '#aeaeb2'

export default function DocumentsPage() {
  const { profile } = useAuth()
  const [search, setSearch] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)

  const { data: documents } = useFirestoreQuery(
    useMemo(() => query(documentsCol, orderBy('createdAt', 'desc')), [])
  )
  const { data: members } = useFirestoreQuery(useMemo(() => query(usersCol), []))

  const memberMap = useMemo(() => {
    const m = {}
    members.forEach((mb) => (m[mb.id] = mb))
    return m
  }, [members])

  const filtered = documents.filter((d) =>
    d.name?.toLowerCase().includes(search.toLowerCase())
  )

  async function handleFiles(files) {
    if (!files || files.length === 0) return
    setUploading(true)
    setUploadProgress(0)
    let succeeded = 0
    for (const file of Array.from(files)) {
      try {
        await uploadDocument(file, null, (pct) => setUploadProgress(pct))
        succeeded++
      } catch (err) {
        toast.error(`Failed to upload ${file.name}`)
      }
    }
    if (succeeded > 0) toast.success(`${succeeded} file(s) uploaded`)
    setUploading(false)
    setUploadProgress(0)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  async function handleDelete(doc) {
    if (!window.confirm(`Delete "${doc.name}"?`)) return
    try {
      await deleteDocument(doc.id, doc.storagePath)
      toast.success('File deleted')
    } catch {
      toast.error('Failed to delete file')
    }
  }

  const isAdmin = profile?.role === 'admin'

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar
        title="Documents"
        actions={
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: DIM }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files..."
                className="pl-9 pr-4 py-2 text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 w-52"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: '#3a3a3c', color: '#f2f2f7' }}
              />
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg"
              style={{ backgroundColor: ACCENT, color: '#fff' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#059669')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = ACCENT)}
            >
              <Upload size={16} />
              Upload
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </div>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors"
          style={
            dragging
              ? { borderColor: ACCENT, backgroundColor: '#ecfdf5' }
              : { borderColor: BORDER, backgroundColor: 'transparent' }
          }
          onMouseEnter={(e) => {
            if (!dragging) e.currentTarget.style.borderColor = ACCENT
          }}
          onMouseLeave={(e) => {
            if (!dragging) e.currentTarget.style.borderColor = BORDER
          }}
        >
          <Upload
            size={32}
            className="mx-auto mb-2"
            style={{ color: dragging ? ACCENT : DIM }}
          />
          {uploading ? (
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: ACCENT }}>Uploading...</p>
              <div
                className="w-48 mx-auto rounded-full h-2"
                style={{ backgroundColor: BORDER }}
              >
                <div
                  className="h-2 rounded-full transition-all"
                  style={{ width: `${uploadProgress}%`, backgroundColor: ACCENT }}
                />
              </div>
              <p className="text-xs mt-1" style={{ color: DIM }}>{uploadProgress}%</p>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium" style={{ color: MUTED }}>
                Drop files here or click to upload
              </p>
              <p className="text-xs mt-1" style={{ color: DIM }}>Any file type accepted</p>
            </>
          )}
        </div>

        {/* File List */}
        <div
          className="rounded-lg overflow-hidden"
          style={{ backgroundColor: BG, border: `1px solid ${BORDER}` }}
        >
          <div
            className="flex items-center justify-between px-5 py-3"
            style={{ borderBottom: `1px solid ${BORDER}`, backgroundColor: BG }}
          >
            <div
              className="flex items-center gap-4 text-xs font-medium uppercase tracking-wide"
              style={{ color: MUTED }}
            >
              <span className="w-8" />
              <span className="flex-1">Name</span>
              <span className="w-24 text-right">Size</span>
              <span className="w-36">Uploaded By</span>
              <span className="w-32">Date</span>
              <span className="w-20" />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16" style={{ color: DIM }}>
              <FileText size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No files yet. Upload your first document!</p>
            </div>
          ) : (
            <div style={{ borderTop: 'none' }}>
              {filtered.map((doc) => {
                const uploader = memberMap[doc.uploadedBy]
                return (
                  <div
                    key={doc.id}
                    className="flex items-center gap-4 px-5 py-3 transition-colors"
                    style={{ borderBottom: `1px solid ${BG}` }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = BG)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span className="text-2xl w-8 shrink-0">{getFileIcon(doc.fileType)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: CHARCOAL }}>
                        {doc.name}
                      </p>
                      {doc.description && (
                        <p className="text-xs truncate" style={{ color: DIM }}>{doc.description}</p>
                      )}
                    </div>
                    <span className="text-sm w-24 text-right shrink-0" style={{ color: MUTED }}>
                      {formatFileSize(doc.fileSize)}
                    </span>
                    <div className="w-36 shrink-0">
                      {uploader && (
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${getAvatarColor(uploader.displayName)}`}
                          >
                            {getInitials(uploader.displayName)}
                          </div>
                          <span className="text-xs truncate" style={{ color: MUTED }}>
                            {uploader.displayName}
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="text-xs w-32 shrink-0" style={{ color: DIM }}>
                      {formatDate(doc.createdAt)}
                    </span>
                    <div className="flex items-center gap-1 w-20 justify-end shrink-0">
                      <a
                        href={doc.downloadURL}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg"
                        style={{ color: ACCENT }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ecfdf5')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        title="Download"
                      >
                        <Download size={15} />
                      </a>
                      {(isAdmin || doc.uploadedBy === profile?.uid) && (
                        <button
                          onClick={() => handleDelete(doc)}
                          className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
