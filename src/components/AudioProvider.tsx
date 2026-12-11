"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import type { LyricLine } from "@/app/api/lyrics/route";

export type LyricLang = "romaji" | "japanese";

interface AudioContextValue {
  entered: boolean;
  soundEnabled: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  fullscreen: boolean;
  lyricLang: LyricLang;
  lyrics: LyricLine[];
  activeLyricIndex: number;
  setFullscreen: (open: boolean) => void;
  setLyricLang: (lang: LyricLang) => void;
  enterSite: () => void;
  toggleSoundPreference: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (v: number) => void;
  seek: (time: number) => void;
}

const AudioCtx = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [entered, setEntered] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.45);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [lyricLang, setLyricLang] = useState<LyricLang>("romaji");
  const [lyricsData, setLyricsData] = useState<{
    romaji: LyricLine[];
    japanese: LyricLine[];
  }>({ romaji: [], japanese: [] });

  useEffect(() => {
    try {
      if (sessionStorage.getItem("lucids_entered") === "1") {
        setEntered(true);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/lyrics")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setLyricsData({
          romaji: Array.isArray(data.romaji) ? data.romaji : [],
          japanese: Array.isArray(data.japanese) ? data.japanese : [],
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const audio = new Audio(siteConfig.music.src);
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0.45;
    audioRef.current = audio;

    const onLoaded = () => setDuration(audio.duration || 0);
    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    return () => {
      audio.pause();
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, []);

  const enterSite = useCallback(() => {
    setEntered(true);
    try {
      sessionStorage.setItem("lucids_entered", "1");
    } catch {
      // ignore
    }
    const audio = audioRef.current;
    if (audio && soundEnabled) {
      audio.muted = false;
      setIsMuted(false);
      audio.play().catch(() => {
        // Browser may still block if triggered non-interactively
      });
    }
  }, [soundEnabled]);

  const toggleSoundPreference = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setIsMuted(audio.muted);
  }, []);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    const audio = audioRef.current;
    if (audio) {
      audio.volume = clamped;
      audio.muted = clamped === 0;
    }
    setIsMuted(clamped === 0);
  }, []);

  const seek = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    audio.currentTime = Math.max(0, Math.min(time, audio.duration || 0));
    setCurrentTime(audio.currentTime);
  }, []);

  const lyrics = useMemo(
    () => (lyricLang === "japanese" ? lyricsData.japanese : lyricsData.romaji),
    [lyricLang, lyricsData]
  );

  const activeLyricIndex = useMemo(() => {
    if (lyrics.length === 0) return -1;
    let idx = -1;
    for (let i = 0; i < lyrics.length; i++) {
      if (currentTime + 0.15 >= lyrics[i].time) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [currentTime, lyrics]);

  useEffect(() => {
    if (!entered) return;
    document.title = isPlaying
      ? `▶ ${siteConfig.music.title} · ${siteConfig.music.artist}`
      : siteConfig.title;
  }, [entered, isPlaying]);

  return (
    <AudioCtx.Provider
      value={{
        entered,
        soundEnabled,
        isPlaying,
        isMuted,
        volume,
        currentTime,
        duration,
        fullscreen,
        lyricLang,
        lyrics,
        activeLyricIndex,
        setFullscreen,
        setLyricLang,
        enterSite,
        toggleSoundPreference,
        togglePlay,
        toggleMute,
        setVolume,
        seek,
      }}
    >
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error("useAudio must be used inside AudioProvider");
  return ctx;
}
