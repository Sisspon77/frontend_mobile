import React, { useRef, useState } from 'react';
import { View, PanResponder, StyleSheet } from 'react-native';

interface Props {
  position: number;   // secondes
  duration: number;   // secondes
  onSeek: (seconds: number) => void;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Barre de progression glissable (sans librairie externe). */
export default function SeekBar({ position, duration, onSeek }: Props) {
  const [dragRatio, setDragRatio] = useState<number | null>(null);
  const [holdRatio, setHoldRatio] = useState<number | null>(null); // garde la position après relâchement
  const widthRef = useRef(1);
  const startXRef = useRef(0);
  const durationRef = useRef(duration);
  const onSeekRef = useRef(onSeek);
  durationRef.current = duration;
  onSeekRef.current = onSeek;

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        startXRef.current = e.nativeEvent.locationX;
        setDragRatio(clamp(startXRef.current / widthRef.current));
      },
      onPanResponderMove: (_, g) => {
        setDragRatio(clamp((startXRef.current + g.dx) / widthRef.current));
      },
      onPanResponderRelease: (_, g) => {
        const r = clamp((startXRef.current + g.dx) / widthRef.current);
        setDragRatio(null);
        setHoldRatio(r);
        setTimeout(() => setHoldRatio(null), 700);
        onSeekRef.current(r * durationRef.current);
      },
      onPanResponderTerminate: () => setDragRatio(null),
    })
  ).current;

  const base = duration > 0 ? clamp(position / duration) : 0;
  const ratio = dragRatio ?? holdRatio ?? base;
  const active = dragRatio !== null;

  return (
    <View
      style={styles.touchArea}
      onLayout={(e) => { widthRef.current = Math.max(1, e.nativeEvent.layout.width); }}
      {...pan.panHandlers}
    >
      <View style={styles.track} pointerEvents="none">
        <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
      </View>
      <View
        pointerEvents="none"
        style={[styles.thumb, { left: `${ratio * 100}%`, transform: [{ scale: active ? 1.3 : 1 }] }]}
      />
    </View>
  );
}

const THUMB = 14;

const styles = StyleSheet.create({
  touchArea: { height: 32, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' },
  fill: { height: 4, backgroundColor: '#fff' },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    marginLeft: -THUMB / 2,
    backgroundColor: '#fff',
  },
});
