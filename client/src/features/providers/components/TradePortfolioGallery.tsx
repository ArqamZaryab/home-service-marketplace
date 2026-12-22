import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Expand,
  ImagePlus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { EditorialMedia } from '../../../components/EditorialMedia';
import { Button, Input } from '../../../components/ui';
import {
  buildTradePortfolioPhotos,
  getTradeMedia,
  handleImageError,
  type TradeCategoryInput,
  type TradeGalleryPhoto,
} from '../../../config/tradeMedia';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import {
  loadProviderPortfolioPhotos,
  saveProviderPortfolioPhotos,
  subscribeProviderPortfolio,
} from '../../../lib/providerPortfolio';

const LIGHTBOX_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface TradePortfolioGalleryProps {
  /** Unique provider profile ID (or user ID before profile creation) used for custom portfolio photos. */
  providerKey: string;
  /** Provider's trade category slug or object. */
  category: TradeCategoryInput;
  /** Highlight and unlock portfolio photo management when the logged-in provider views their own profile. */
  isOwnProfile?: boolean;
  /** Compact 2-column strip layout for slide-over drawers. */
  compact?: boolean;
  className?: string;
}

/**
 * Displays a provider's trade-specific work gallery (aspect-[4/3], 1.03x hover zoom, Obsidian framing)
 * with graceful trade-matched fallbacks, a full-screen Obsidian Lightbox modal (Esc + arrow keys),
 * and an inline portfolio editor when viewing your own profile.
 */
export function TradePortfolioGallery({
  providerKey,
  category,
  isOwnProfile = false,
  compact = false,
  className = '',
}: TradePortfolioGalleryProps) {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const trade = useMemo(() => getTradeMedia(category), [category]);
  const [customPhotos, setCustomPhotos] = useState<TradeGalleryPhoto[]>(() =>
    loadProviderPortfolioPhotos(providerKey)
  );
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [editorError, setEditorError] = useState<string | null>(null);
  const [editorStatus, setEditorStatus] = useState<string | null>(null);

  useEffect(() => {
    setCustomPhotos(loadProviderPortfolioPhotos(providerKey));
    return subscribeProviderPortfolio(providerKey, (nextPhotos) => {
      setCustomPhotos(nextPhotos);
    });
  }, [providerKey]);

  const galleryPhotos = useMemo(
    () => buildTradePortfolioPhotos(category, customPhotos),
    [category, customPhotos]
  );

  const activeIndex = Math.max(
    0,
    galleryPhotos.findIndex((photo) => photo.id === selectedPhotoId)
  );
  const activePhoto = galleryPhotos[activeIndex] ?? galleryPhotos[0];
  const isLightboxOpen = lightboxIndex !== null && galleryPhotos[lightboxIndex] !== undefined;

  useFocusTrap({
    isOpen: isLightboxOpen,
    onEscape: () => setLightboxIndex(null),
    containerRef: lightboxRef,
  });

  // Keyboard ArrowLeft / ArrowRight navigation inside Lightbox
  useEffect(() => {
    if (!isLightboxOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % galleryPhotos.length
        );
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [galleryPhotos.length, isLightboxOpen]);

  const handleAddByUrl = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEditorError(null);
    setEditorStatus(null);

    const trimmedUrl = photoUrl.trim();
    if (!trimmedUrl) {
      setEditorError('Enter an image URL or upload a photo from your device.');
      return;
    }

    const isAllowedUrl =
      trimmedUrl.startsWith('/') ||
      trimmedUrl.startsWith('https://') ||
      trimmedUrl.startsWith('http://') ||
      trimmedUrl.startsWith('data:image/');

    if (!isAllowedUrl) {
      setEditorError('Please provide a valid image URL (https://...) or upload a file.');
      return;
    }

    const nextPhoto: TradeGalleryPhoto = {
      id: `custom-${Date.now()}`,
      src: trimmedUrl,
      alt: photoCaption.trim() || `${trade.label} portfolio work`,
      caption: photoCaption.trim() || `${trade.label} completed craft`,
      isCustom: true,
    };

    const nextList = [nextPhoto, ...customPhotos].slice(0, 8);
    setCustomPhotos(nextList);
    saveProviderPortfolioPhotos(providerKey, nextList);
    setSelectedPhotoId(nextPhoto.id);
    setPhotoUrl('');
    setPhotoCaption('');
    setEditorStatus('Portfolio photo added to your showcase.');
  };

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    setEditorError(null);
    setEditorStatus(null);

    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      setEditorError('Only image files (JPG, PNG, WebP) are supported.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setEditorError('Please choose an image smaller than 3 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setEditorError('Could not read the selected image.');
        return;
      }
      const nextPhoto: TradeGalleryPhoto = {
        id: `upload-${Date.now()}`,
        src: result,
        alt: photoCaption.trim() || `${trade.label} work sample`,
        caption:
          photoCaption.trim() ||
          file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') ||
          `${trade.label} showcase photo`,
        isCustom: true,
      };
      const nextList = [nextPhoto, ...customPhotos].slice(0, 8);
      setCustomPhotos(nextList);
      saveProviderPortfolioPhotos(providerKey, nextList);
      setSelectedPhotoId(nextPhoto.id);
      setPhotoCaption('');
      setEditorStatus('Uploaded photo saved to your portfolio.');
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleRemoveCustomPhoto = (id: string) => {
    const nextList = customPhotos.filter((photo) => photo.id !== id);
    setCustomPhotos(nextList);
    saveProviderPortfolioPhotos(providerKey, nextList);
    setEditorStatus('Removed photo from your portfolio.');
  };

  const handleResetDefaults = () => {
    setCustomPhotos([]);
    saveProviderPortfolioPhotos(providerKey, []);
    setSelectedPhotoId(null);
    setEditorStatus(`Restored curated ${trade.label} gallery.`);
  };

  const lightboxPhoto = isLightboxOpen ? galleryPhotos[lightboxIndex as number] : null;
  const formattedLightboxCounter =
    lightboxIndex !== null
      ? `${String(lightboxIndex + 1).padStart(2, '0')}/${String(galleryPhotos.length).padStart(2, '0')}`
      : '';

  return (
    <>
      <section
        data-testid="trade-portfolio-gallery"
        aria-label={`${trade.label} Portfolio Gallery`}
        className={`rounded-[10px] border bg-[#181B1A]/95 p-4 backdrop-blur-md sm:p-5 ${
          isOwnProfile ? 'border-[#E8EE26]/50 bg-[#E8EE26]/[0.04]' : 'border-white/10'
        } ${className}`.trim()}
      >
        {/* Header strip */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8EE26]/40 bg-[#121413] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[#E8EE26]">
                {trade.tradeCode}
              </span>
              {isOwnProfile && (
                <span className="inline-flex items-center rounded-full bg-[#E8EE26] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#121413]">
                  YOU
                </span>
              )}
            </div>
            <h3 className="font-display text-lg font-medium tracking-[-0.03em] text-[#F4EFE6]">
              {isOwnProfile ? 'Your Craft Portfolio' : `${trade.label} Work Gallery`}
            </h3>
          </div>

          {isOwnProfile && (
            <Button
              type="button"
              variant={isEditorOpen ? 'volt' : 'secondary'}
              size="sm"
              onClick={() => setIsEditorOpen((prev) => !prev)}
              className={
                isEditorOpen
                  ? ''
                  : 'border-[#E8EE26]/45 bg-[#121413] text-[#E8EE26] hover:border-[#E8EE26] hover:bg-[#121413]'
              }
            >
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isEditorOpen ? 'Done Editing' : 'Manage Photos'}</span>
            </Button>
          )}
        </div>

        {/* Featured active frame (click to open Lightbox) */}
        {!compact && activePhoto && (
          <button
            type="button"
            onClick={() => setLightboxIndex(activeIndex)}
            aria-label={`Open ${activePhoto.caption} in full-screen lightbox`}
            className="mb-3.5 block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8EE26] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121413]"
          >
            <EditorialMedia
              src={activePhoto.src}
              alt={activePhoto.alt}
              aspect="4/3"
              priority
              className="rounded-[8px]"
              topOverlay={
                <>
                  <span className="rounded-full border border-white/15 bg-[#121413]/85 px-2 py-0.5 font-mono text-[9px] uppercase text-[#E8EE26] backdrop-blur-sm">
                    {activePhoto.isCustom ? 'UPLOADED' : 'CURATED'}
                  </span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#121413]/85 text-[#F4EFE6] backdrop-blur-sm">
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </>
              }
              bottomOverlay={
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span className="truncate font-mono text-[10px] uppercase tracking-[0.03em] text-[#F4EFE6]">
                    {activePhoto.caption}
                  </span>
                  <span className="shrink-0 font-mono text-[9px] uppercase text-[#D6D2CA]">
                    {String(activeIndex + 1).padStart(2, '0')}/
                    {String(galleryPhotos.length).padStart(2, '0')}
                  </span>
                </div>
              }
            />
          </button>
        )}

        {/* 4:3 Work Photo Strip / Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {galleryPhotos.map((photo, index) => {
            const isSelected = activePhoto?.id === photo.id;
            return (
              <div key={photo.id} className="relative">
                <button
                  type="button"
                  data-testid={`portfolio-photo-${index}`}
                  onClick={() => {
                    setSelectedPhotoId(photo.id);
                    setLightboxIndex(index);
                  }}
                  aria-label={`Open ${photo.caption}`}
                  className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8EE26] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121413]"
                >
                  <EditorialMedia
                    src={photo.src}
                    alt={photo.alt}
                    aspect="4/3"
                    priority={compact && index < 2}
                    className={`rounded-[8px] transition-colors ${
                      isSelected && !compact
                        ? 'border-[#E8EE26]'
                        : 'hover:border-[#E8EE26]/55'
                    }`}
                    bottomOverlay={
                      <span className="flex items-center justify-between gap-1 px-2 pb-1.5 font-mono text-[9px] uppercase tracking-[0.02em] text-[#F4EFE6]">
                        <span className="truncate">{photo.caption}</span>
                        <span className="shrink-0 text-[#D6D2CA]">0{index + 1}</span>
                      </span>
                    }
                  />
                </button>

                {isOwnProfile && photo.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomPhoto(photo.id)}
                    aria-label={`Remove ${photo.caption}`}
                    className="absolute right-1.5 top-1.5 z-30 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#121413]/90 text-[#F4EFE6] transition-colors hover:border-[#EF4444] hover:text-[#EF4444]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Inline Editable Portfolio Controls (Own Provider Profile only) */}
        {isOwnProfile && (
          <div className="mt-4 space-y-3 border-t border-white/10 pt-3.5">
            {!isEditorOpen ? (
              <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.02em] text-[#D6D2CA]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#E8EE26]" aria-hidden="true" />
                <span>
                  {customPhotos.length > 0
                    ? `${customPhotos.length} custom photo${customPhotos.length === 1 ? '' : 's'} live alongside curated ${trade.label} fallbacks.`
                    : `Showing curated ${trade.label} photography. Click "Manage Photos" to add your own work.`}
                </span>
              </p>
            ) : (
              <form onSubmit={handleAddByUrl} className="space-y-3" noValidate>
                <p className="font-mono text-[10px] uppercase tracking-[0.03em] text-[#E8EE26]">
                  Add Work Photo to Your {trade.label} Showcase
                </p>

                <Input
                  label="Photo Caption"
                  name="portfolioCaption"
                  tone="obsidian"
                  placeholder={`e.g., Completed ${trade.label.toLowerCase()} installation`}
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                />

                <Input
                  label="Image URL"
                  name="portfolioPhotoUrl"
                  tone="obsidian"
                  placeholder="https://... or /images/trades/..."
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <Button type="submit" variant="volt" size="sm">
                    Add Photo URL
                  </Button>

                  <input
                    ref={fileInputRef}
                    id={fileInputId}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="border-white/15 bg-[#121413] text-[#F4EFE6] hover:border-[#E8EE26]/60"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload File</span>
                  </Button>

                  {customPhotos.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleResetDefaults}
                      className="text-[#D6D2CA] hover:text-[#F4EFE6]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </Button>
                  )}
                </div>

                {editorError && (
                  <p role="alert" className="font-mono text-[11px] text-[#FCA5A5]">
                    {editorError}
                  </p>
                )}
                {editorStatus && (
                  <p role="status" className="font-mono text-[11px] text-[#E8EE26]">
                    {editorStatus}
                  </p>
                )}
              </form>
            )}
          </div>
        )}
      </section>

      {/* Full-Screen Obsidian Portfolio Lightbox Modal */}
      {isLightboxOpen && lightboxPhoto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${trade.label} gallery lightbox`}
          data-testid="portfolio-lightbox"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: LIGHTBOX_EASE }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#121413]/95 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            ref={lightboxRef}
            tabIndex={-1}
            className="relative flex w-full max-w-4xl flex-col gap-4 focus:outline-none"
          >
            {/* Top Lightbox Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#E8EE26]/45 bg-[#181B1A] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#E8EE26]">
                  {trade.tradeCode}
                </span>
                <span
                  data-testid="lightbox-counter"
                  className="font-mono text-xs font-medium tracking-[0.08em] text-[#F4EFE6]"
                >
                  {formattedLightboxCounter}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-[#181B1A] text-[#F4EFE6] transition-colors hover:border-[#E8EE26] hover:text-[#E8EE26]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Framed Lightbox Media */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-white/15 bg-[#181B1A]">
              <AnimatePresence initial={false}>
                <motion.img
                  key={lightboxPhoto.id}
                  src={lightboxPhoto.src}
                  alt={lightboxPhoto.alt}
                  onError={handleImageError}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: LIGHTBOX_EASE }}
                  className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
                />
              </AnimatePresence>
            </div>

            {/* Bottom Caption & Prev / Next Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <p className="font-mono text-xs uppercase tracking-[0.04em] text-[#F4EFE6]">
                {lightboxPhoto.caption}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
                    )
                  }
                  aria-label="Previous photo"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-[#181B1A] text-[#F4EFE6] transition-colors hover:border-[#E8EE26] hover:text-[#E8EE26]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % galleryPhotos.length
                    )
                  }
                  aria-label="Next photo"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 bg-[#181B1A] text-[#F4EFE6] transition-colors hover:border-[#E8EE26] hover:text-[#E8EE26]"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
}
