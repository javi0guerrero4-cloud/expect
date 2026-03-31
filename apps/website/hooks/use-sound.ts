"use client";

import { useEffect, useRef, useState } from "react";
import { useMountEffect } from "@/hooks/use-mount-effect";
import type { SoundAsset, UseSoundOptions, UseSoundReturn } from "@/lib/sound-types";

let audioContext: AudioContext | null = null;
const bufferCache = new Map<string, AudioBuffer>();

const getAudioContext = (): AudioContext => {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
};

const decodeAudioData = async (dataUri: string): Promise<AudioBuffer> => {
  const cached = bufferCache.get(dataUri);
  if (cached) return cached;

  const context = getAudioContext();
  const base64 = dataUri.split(",")[1];
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let index = 0; index < binaryString.length; index += 1) {
    bytes[index] = binaryString.charCodeAt(index);
  }

  const audioBuffer = await context.decodeAudioData(bytes.buffer.slice(0));
  bufferCache.set(dataUri, audioBuffer);
  return audioBuffer;
};

export function useSound(sound: SoundAsset, options: UseSoundOptions = {}): UseSoundReturn {
  const {
    volume = 1,
    playbackRate = 1,
    interrupt = false,
    soundEnabled = true,
    onPlay,
    onEnd,
    onPause,
    onStop,
  } = options;

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState<number | null>(sound.duration ?? null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    let cancelled = false;
    decodeAudioData(sound.dataUri).then((buffer) => {
      if (!cancelled) {
        bufferRef.current = buffer;
        setDuration(buffer.duration);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [sound.dataUri]);

  const stop = () => {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
      } catch {}
      sourceRef.current = null;
    }
    setIsPlaying(false);
    onStop?.();
  };

  const play = (overrides?: { volume?: number; playbackRate?: number }) => {
    if (!soundEnabled) return;

    const context = getAudioContext();
    void context.resume();

    const startPlaybackWithBuffer = (buffer: AudioBuffer) => {
      if (!soundEnabled) return;

      if (interrupt && sourceRef.current) {
        stop();
      }

      const source = context.createBufferSource();
      const gain = context.createGain();

      source.buffer = buffer;
      source.playbackRate.value = overrides?.playbackRate ?? playbackRate;
      gain.gain.value = overrides?.volume ?? volume;

      source.connect(gain);
      gain.connect(context.destination);

      source.onended = () => {
        setIsPlaying(false);
        onEnd?.();
      };

      source.start(0);
      sourceRef.current = source;
      gainRef.current = gain;
      setIsPlaying(true);
      onPlay?.();
    };

    const run = (buffer: AudioBuffer) => {
      if (context.state === "suspended") {
        void context.resume().then(() => {
          startPlaybackWithBuffer(buffer);
        });
      } else {
        startPlaybackWithBuffer(buffer);
      }
    };

    if (bufferRef.current) {
      run(bufferRef.current);
      return;
    }

    void decodeAudioData(sound.dataUri).then((buffer) => {
      bufferRef.current = buffer;
      setDuration(buffer.duration);
      if (!soundEnabled) return;
      run(buffer);
    });
  };

  const pause = () => {
    stop();
    onPause?.();
  };

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume;
    }
  }, [volume]);

  useMountEffect(() => {
    return () => {
      if (sourceRef.current) {
        try {
          sourceRef.current.stop();
        } catch {}
      }
    };
  });

  return [play, { stop, pause, isPlaying, duration, sound }] as const;
}
