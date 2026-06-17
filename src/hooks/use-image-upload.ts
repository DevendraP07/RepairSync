"use client";

import { useState } from "react";
import { toast } from "sonner";
import { fileToBase64 } from "@/lib/utils";

export function useImageUpload(maxImages = 4) {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const addImages = async (files: FileList) => {
    if (images.length + files.length > maxImages) {
      toast.error(`Max ${maxImages} images allowed`);
      return;
    }
    setLoading(true);
    try {
      const base64s = await Promise.all(
        Array.from(files).map(async (file) => {
          if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image`);
          if (file.size > 2 * 1024 * 1024) throw new Error(`${file.name} exceeds 2MB`);
          return fileToBase64(file);
        })
      );
      setImages((prev) => [...prev, ...base64s]);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const reset = () => setImages([]);

  return { images, addImages, removeImage, reset, loading };
}