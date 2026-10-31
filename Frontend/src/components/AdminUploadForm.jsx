import React, { useEffect, useState } from 'react'
import { ImagePlus, MapPin, Package, Upload } from 'lucide-react'

const pickupBlocks = [
  'Admin Block',
  'Main Admin Block',
  'Library',
  'CSE Department Office',
  'Mechanical Department Office',
  'Mechanical Department Reception',
  'Electronics & Communication Department Office',
  'Civil Engineering Department Office',
]

const AdminUploadForm = () => {
  const [title, setTitle] = useState('')
  const [foundAt, setFoundAt] = useState('')
  const [currentPickupBlock, setCurrentPickupBlock] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const handleSubmit = (event) => {
    event.preventDefault()
    setNotice('Your item details are ready. Listing submission is not connected yet.')
  }

  return (
    <main className="min-h-[calc(100vh-4.5rem)] bg-dark-bg px-4 py-10 sm:px-6 lg:px-8">
      <section className="glass-card mx-auto max-w-2xl overflow-hidden">
        <div className="border-b border-glass-border px-6 py-6 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-glass-surface border border-glass-border text-primary-green">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Post a found item</h1>
              <p className="mt-1 text-sm text-text-muted">
                Add where the item was found and where it can be collected.
              </p>
            </div>
          </div>
        </div>

        <form className="space-y-6 p-6 sm:p-8" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="item-title" className="mb-2 block text-sm font-semibold text-text-main">
              Item Title
            </label>
            <input
              id="item-title"
              name="title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              className="w-full rounded-xl border border-glass-border bg-glass-surface px-4 py-3 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-2 focus:ring-soft-mint/20"
              placeholder="e.g. Blue water bottle"
            />
          </div>

          <div>
            <label htmlFor="found-at" className="mb-2 block text-sm font-semibold text-text-main">
              Found At
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary-green" />
              <input
                id="found-at"
                name="foundAt"
                value={foundAt}
                onChange={(event) => setFoundAt(event.target.value)}
                required
                className="w-full rounded-xl border border-glass-border bg-glass-surface py-3 pl-11 pr-4 text-sm text-text-main placeholder:text-text-muted outline-none transition focus:border-soft-mint focus:ring-2 focus:ring-soft-mint/20"
                placeholder="Where was it originally found?"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pickup-block" className="mb-2 block text-sm font-semibold text-text-main">
              Current Pickup Block
            </label>
            <select
              id="pickup-block"
              name="currentPickupBlock"
              value={currentPickupBlock}
              onChange={(event) => setCurrentPickupBlock(event.target.value)}
              required
              className="w-full appearance-none rounded-xl border border-glass-border bg-glass-surface px-4 py-3 text-sm text-text-main outline-none transition focus:border-soft-mint focus:ring-2 focus:ring-soft-mint/20 [&>option]:bg-dark-bg [&>option]:text-text-main"
            >
              <option value="" disabled>Select a pickup location</option>
              {pickupBlocks.map((block) => (
                <option key={block} value={block}>{block}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="item-image" className="mb-2 block text-sm font-semibold text-text-main">
              Item Image <span className="font-normal text-text-muted">(optional)</span>
            </label>
            <label
              htmlFor="item-image"
              className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-glass-border bg-glass-surface/50 p-5 text-center transition hover:bg-glass-surface"
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt={`Preview of ${imageFile.name}`}
                  className="max-h-64 w-full rounded-xl object-contain"
                />
              ) : (
                <>
                  <ImagePlus className="h-8 w-8 text-primary-green" />
                  <span className="mt-3 text-sm font-semibold text-white">Choose an image</span>
                  <span className="mt-1 text-xs text-text-muted">PNG, JPG, or another image format</span>
                </>
              )}
              <input
                id="item-image"
                name="imageFile"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => {
                  const selectedFile = event.target.files?.[0] ?? null
                  setImageFile(selectedFile)
                  setImagePreview(selectedFile ? URL.createObjectURL(selectedFile) : '')
                  setNotice('')
                }}
              />
            </label>
            {imageFile && (
              <p className="mt-2 truncate text-xs text-text-muted">{imageFile.name}</p>
            )}
          </div>

          {notice && (
            <p role="status" className="rounded-xl border border-glass-border bg-glass-surface px-4 py-3 text-sm text-soft-mint">
              {notice}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary w-full py-3.5"
          >
            <Upload className="h-4 w-4" />
            Submit item
          </button>
        </form>
      </section>
    </main>
  )
}

export default AdminUploadForm
