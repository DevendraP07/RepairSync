"use client";

import { X, ZoomIn } from "lucide-react";
import { useState } from "react";

interface ImagePreviewProps {
  images: string[];
  className?: string;
}

export function ImagePreview({ images, className }: ImagePreviewProps) {
  const [preview, setPreview] = useState<string | null>(null);

  if (!images || images.length === 0) return null;

  return (
    <>
      <div className={`grid grid-cols-3 gap-2 ${className ?? ""}`}>
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => setPreview(img)}
            className="relative aspect-square rounded-lg overflow-hidden bg-muted group hover:opacity-90 transition-opacity"
          >
            <img
              src={img}
              alt={`Image ${i + 1}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </button>
        ))}
      </div>

      {/* Fullscreen modal */}
      {preview && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}
        >
          <button
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
            onClick={() => setPreview(null)}
          >
            <X className="w-5 h-5 text-white" />
          </button>
          <img
            src={preview}
            alt="Preview"
            className="max-w-full max-h-[90vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}