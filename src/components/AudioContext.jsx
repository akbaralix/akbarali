import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { AudioCtx } from "./audioStore";

export const AudioProvider = ({ children }) => {
  // Audio obyekti faqat bir marta yaratiladi (avval har renderda yangisi yaratilardi)
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [trackTitle, setTrackTitle] = useState("");

  const getAudio = useCallback(() => {
    if (!audioRef.current) audioRef.current = new Audio();
    return audioRef.current;
  }, []);

  useEffect(() => {
    const audio = getAudio();

    const handleTimeUpdate = () => {
      if (audio.duration) setProgress((audio.currentTime / audio.duration) * 100);
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [getAudio]);

  // play() Promise qaytaradi — brauzer bloklasa xatoni ushlaymiz.
  // isPlaying holati endi audio hodisalaridan olinadi, shuning uchun
  // UI hech qachon haqiqiy holatdan farq qilmaydi.
  const safePlay = useCallback((audio) => {
    audio.play().catch((err) => {
      console.warn("Audio ijro etilmadi:", err?.message);
      setIsPlaying(false);
    });
  }, []);

  const playTrack = useCallback(
    (trackSrc, title = "Audio Track") => {
      const audio = getAudio();

      if (currentTrack !== trackSrc) {
        audio.src = trackSrc;
        setCurrentTrack(trackSrc);
        setTrackTitle(title);
        setProgress(0);
        safePlay(audio);
      } else if (audio.paused) {
        safePlay(audio);
      } else {
        audio.pause();
      }
    },
    [currentTrack, getAudio, safePlay],
  );

  const handleProgressChange = useCallback(
    (newProgress) => {
      const audio = getAudio();
      const value = Number(newProgress);
      if (audio.duration) {
        audio.currentTime = (value / 100) * audio.duration;
        setProgress(value);
      }
    },
    [getAudio],
  );

  const stopTrack = useCallback(() => {
    const audio = getAudio();
    audio.pause();
    audio.currentTime = 0;
    setCurrentTrack(null);
    setIsPlaying(false);
    setProgress(0);
  }, [getAudio]);

  const value = useMemo(
    () => ({
      isPlaying,
      progress,
      currentTrack,
      trackTitle,
      stopTrack,
      playTrack,
      handleProgressChange,
    }),
    [isPlaying, progress, currentTrack, trackTitle, stopTrack, playTrack, handleProgressChange],
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
};
