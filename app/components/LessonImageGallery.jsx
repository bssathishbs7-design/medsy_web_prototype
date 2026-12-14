"use client";

import { useEffect, useRef, useState } from "react";
import FullscreenRoundedIcon from "@mui/icons-material/FullscreenRounded";
import "./LessonImageGallery.css";

/**
 * Viewport-sized previews; expansion uses the caller's viewer and access checks.
 * @param {{images: Array<{img_src: string, url?: string, title?: string, caption?: string}>, onExpand: (src: string, url?: string) => void, onImageLoad?: (src: string) => void, onImageError: (src: string) => void}} props
 */
export default function LessonImageGallery({ images, onExpand, onImageLoad, onImageError }) {
  const [loadedSources, setLoadedSources] = useState(() => new Set());
  const renderedAt = useRef(new Map());
  const loadTimers = useRef(new Set());

  useEffect(() => () => loadTimers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const markLoaded = (src) => {
    const shownFor = Date.now() - (renderedAt.current.get(src) || Date.now());
    const markVisible = () => {
      setLoadedSources((current) => current.has(src) ? current : new Set(current).add(src));
      onImageLoad?.(src);
    };
    const delay = Math.max(0, 300 - shownFor);
    if (!delay) return markVisible();
    const timer = window.setTimeout(() => {
      loadTimers.current.delete(timer);
      markVisible();
    }, delay);
    loadTimers.current.add(timer);
  };

  return (
    <div className="lesson-image-gallery">
      {images.slice(0, 3).map((image, index) => {
        if (!renderedAt.current.has(image.img_src)) renderedAt.current.set(image.img_src, Date.now());
        const label = [image.caption, image.title].find((value) => typeof value === "string" && value.trim()) || `Lesson image ${index + 1}`;
        return (
          <div className={`lesson-image-preview${loadedSources.has(image.img_src) ? " is-loaded" : ""}`}
            key={image.img_src} aria-busy={!loadedSources.has(image.img_src)}>
            <img src={image.img_src} alt={label} referrerPolicy="no-referrer"
              onLoad={() => markLoaded(image.img_src)}
              onError={() => onImageError(image.img_src)} />
            {!loadedSources.has(image.img_src) && <span className="lesson-image-preview-skeleton" aria-hidden="true" />}
            <button type="button" className="lesson-image-expand" aria-label={`Expand ${label}`}
              title="Expand image" onClick={() => onExpand(image.img_src, image.url)}>
              <FullscreenRoundedIcon aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
