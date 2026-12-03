import { toast } from "react-toastify";

export const MAX_DIRECT_VIDEO_SIZE = 20 * 1024 * 1024; // 20MB
export const MAX_COMPRESSIBLE_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
export const OVERSIZED_VIDEO_ERROR =
  "Please upload a video below 20MB, or upload below 50MB and we will compress it to 20MB.";

/**
 * Compress a browser Video File (20MB - 50MB) down to <= 20MB using canvas + MediaRecorder,
 * reporting live percentage progress (0 - 100) via onProgress.
 */
export const compressVideoFile = (
  file,
  onProgress,
  targetMaxBytes = 18.5 * 1024 * 1024
) => {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = url;

    const cleanup = () => {
      URL.revokeObjectURL(url);
    };

    video.onerror = () => {
      cleanup();
      reject(new Error("Unable to read video file for compression."));
    };

    video.onloadedmetadata = async () => {
      try {
        const duration =
          Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 30;
        const origW = video.videoWidth || 1280;
        const origH = video.videoHeight || 720;

        const maxDim = 480;
        const scale = Math.min(1, maxDim / Math.max(origW, origH));
        const width = Math.max(2, Math.floor((origW * scale) / 2) * 2);
        const height = Math.max(2, Math.floor((origH * scale) / 2) * 2);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        const targetBits = targetMaxBytes * 8;
        const rawBps = Math.floor(targetBits / duration);
        const videoBitsPerSecond = Math.max(250_000, Math.min(1_800_000, rawBps));

        const stream = canvas.captureStream(15);
        const mimeTypes = [
          "video/mp4",
          "video/webm;codecs=vp8",
          "video/webm",
          "video/webm;codecs=vp9",
        ];
        const mimeType = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || "";

        const recorder = new MediaRecorder(stream, {
          ...(mimeType ? { mimeType } : {}),
          videoBitsPerSecond,
        });

        const chunks = [];
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
          cleanup();
          onProgress?.(100);
          const cleanMime = (mimeType || "video/webm").split(";")[0];
          const ext = cleanMime.includes("mp4") ? "mp4" : "webm";
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          const blob = new Blob(chunks, { type: cleanMime });
          const compressedFile = new File([blob], `${baseName}_compressed.${ext}`, {
            type: cleanMime,
            lastModified: Date.now(),
          });
          resolve(compressedFile);
        };

        let rafId = null;
        let lastReported = -1;
        const drawFrame = () => {
          if (video.paused || video.ended) return;
          ctx.drawImage(video, 0, 0, width, height);
          if (duration > 0) {
            const pct = Math.min(99, Math.max(0, Math.round((video.currentTime / duration) * 100)));
            if (pct !== lastReported) {
              lastReported = pct;
              onProgress?.(pct);
            }
          }
          rafId = requestAnimationFrame(drawFrame);
        };

        video.onended = () => {
          if (rafId) cancelAnimationFrame(rafId);
          if (recorder.state !== "inactive") {
            recorder.stop();
          }
        };

        onProgress?.(0);
        recorder.start(500);
        await video.play();
        drawFrame();
      } catch (err) {
        cleanup();
        reject(err);
      }
    };
  });
};

const compressionListeners = new Set();
let currentCompressionState = { isCompressing: false, progress: 0, fileName: "" };

export const subscribeVideoCompression = (listener) => {
  compressionListeners.add(listener);
  listener(currentCompressionState);
  return () => compressionListeners.delete(listener);
};

const notifyCompressionState = (nextState) => {
  currentCompressionState = nextState;
  compressionListeners.forEach((listener) => listener(currentCompressionState));
};

/**
 * Process an array of selected/dropped video files:
 * - <= 20MB: kept as-is
 * - 20MB < size <= 50MB: auto-compressed to <= 20MB with live progress
 * - > 50MB: rejected with OVERSIZED_VIDEO_ERROR
 */
export const processVideoFiles = async (files = [], options = {}) => {
  const { onProgress } = options;
  const list = Array.from(files || []);
  const resultFiles = [];

  const emitProgress = (state) => {
    notifyCompressionState(state);
    onProgress?.(state);
  };

  for (const file of list) {
    if (!(file instanceof File)) {
      resultFiles.push(file);
      continue;
    }

    if (file.size > MAX_COMPRESSIBLE_VIDEO_SIZE) {
      toast.error(OVERSIZED_VIDEO_ERROR);
      return { files: [], error: OVERSIZED_VIDEO_ERROR };
    }

    if (file.size <= MAX_DIRECT_VIDEO_SIZE) {
      resultFiles.push(file);
      continue;
    }

    emitProgress({ isCompressing: true, progress: 0, fileName: file.name });

    try {
      const compressed = await compressVideoFile(file, (pct) => {
        emitProgress({ isCompressing: true, progress: pct, fileName: file.name });
      });

      emitProgress({ isCompressing: false, progress: 0, fileName: "" });

      if (compressed.size > MAX_DIRECT_VIDEO_SIZE) {
        toast.error(OVERSIZED_VIDEO_ERROR);
        return { files: [], error: OVERSIZED_VIDEO_ERROR };
      }

      toast.success(
        `Compressed "${file.name}" (${(compressed.size / (1024 * 1024)).toFixed(1)} MB)`
      );
      resultFiles.push(compressed);
    } catch (err) {
      console.error("Video compression failed:", err);
      emitProgress({ isCompressing: false, progress: 0, fileName: "" });
      const failMsg =
        "Video compression failed. Please try with another video or please upload a video below 20MB.";
      toast.error(failMsg);
      return { files: [], error: failMsg };
    }
  }

  return { files: resultFiles, error: null };
};
