import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Image, PanResponder, View, type GestureResponderEvent } from 'react-native';
import { CARD_ASPECT } from '../../components/CardPhoto';

const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;
const DOUBLE_TAP_MS = 300;
// Dragging further than this (or flicking down) at normal size closes the viewer.
const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 1;
// Movement below this counts as a tap.
const TAP_SLOP = 6;

type Props = {
  uri: string;
  /** Called on a swipe down while the photo is not zoomed. */
  onDismiss: () => void;
};

type Touch = { pageX: number; pageY: number };
const distance = (a: Touch, b: Touch) => Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value));

// A photo fitted to the available space that can be pinched or double-tapped
// to zoom (up to 5×), dragged around while zoomed, and swiped down to dismiss.
// Built on PanResponder and Animated, so it needs no gesture library.
export function ZoomablePhoto({ uri, onDismiss }: Props) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [aspect, setAspect] = useState(CARD_ASPECT);
  const photoWidth = Math.min(box.width, box.height * aspect);
  const photo = { width: photoWidth, height: photoWidth / aspect };

  // The gesture handler is not rebuilt for every new onDismiss, so it can't hold
  // the latest one. It bumps this counter instead, and the effect calls onDismiss.
  const [dismissCount, setDismissCount] = useState(0);
  const handledDismissCount = useRef(0);
  useEffect(() => {
    if (dismissCount !== handledDismissCount.current) {
      handledDismissCount.current = dismissCount;
      onDismiss();
    }
  }, [dismissCount, onDismiss]);

  const [scale] = useState(() => new Animated.Value(1));
  const [x] = useState(() => new Animated.Value(0));
  const [y] = useState(() => new Animated.Value(0));
  const [drop] = useState(() => new Animated.Value(0));

  // Rebuilt only when the sizes change (on layout and when the photo loads, before
  // any gesture), so the gesture state below lives as long as a gesture does.
  const { width: boxWidth, height: boxHeight } = box;
  const { width: photoW, height: photoH } = photo;
  const responder = useMemo(() => {
    const g = { scale: 1, x: 0, y: 0, startScale: 1, startX: 0, startY: 0, startDist: 1, pinching: false, moved: false, lastTap: 0 };

    // How far the zoomed photo may move before its edge leaves the screen edge.
    const limits = (s: number) => {
      return { x: Math.max(0, (photoW * s - boxWidth) / 2), y: Math.max(0, (photoH * s - boxHeight) / 2) };
    };

    const move = (s: number, nx: number, ny: number, animate: boolean) => {
      g.scale = s;
      g.x = nx;
      g.y = ny;
      if (!animate) {
        scale.setValue(s);
        x.setValue(nx);
        y.setValue(ny);
        return;
      }
      const spring = (value: Animated.Value, toValue: number) =>
        Animated.spring(value, { toValue, useNativeDriver: true, bounciness: 0 });
      Animated.parallel([spring(scale, s), spring(x, nx), spring(y, ny)]).start();
    };

    // Double tap: zoom in towards the tapped point, or back out.
    const toggleZoom = (e: GestureResponderEvent) => {
      if (g.scale > 1.01) {
        move(1, 0, 0, true);
        return;
      }
      const s = DOUBLE_TAP_SCALE;
      const lim = limits(s);
      const { locationX, locationY } = e.nativeEvent;
      move(s, clamp((boxWidth / 2 - locationX) * (s - 1), lim.x), clamp((boxHeight / 2 - locationY) * (s - 1), lim.y), true);
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        g.startScale = g.scale;
        g.startX = g.x;
        g.startY = g.y;
        g.pinching = false;
        g.moved = false;
      },
      onPanResponderMove: (e, gesture) => {
        const touches = e.nativeEvent.touches;
        if (touches.length >= 2) {
          const d = distance(touches[0], touches[1]);
          if (!g.pinching) {
            g.pinching = true;
            g.moved = true;
            g.startDist = d || 1;
            g.startScale = g.scale;
            g.startX = g.x;
            g.startY = g.y;
            drop.setValue(0);
            return;
          }
          const s = Math.min(MAX_SCALE, Math.max(1, (g.startScale * d) / g.startDist));
          const lim = limits(s);
          const ratio = s / g.startScale;
          move(s, clamp(g.startX * ratio, lim.x), clamp(g.startY * ratio, lim.y), false);
          return;
        }
        // Lifting one finger after a pinch must not turn into a drag.
        if (g.pinching) return;
        if (Math.abs(gesture.dx) > TAP_SLOP || Math.abs(gesture.dy) > TAP_SLOP) g.moved = true;
        if (g.scale > 1.01) {
          const lim = limits(g.scale);
          move(g.scale, clamp(g.startX + gesture.dx, lim.x), clamp(g.startY + gesture.dy, lim.y), false);
        } else {
          drop.setValue(Math.max(0, gesture.dy));
        }
      },
      onPanResponderRelease: (e, gesture) => {
        if (!g.moved) {
          const now = e.nativeEvent.timestamp;
          if (now - g.lastTap < DOUBLE_TAP_MS) {
            g.lastTap = 0;
            toggleZoom(e);
          } else {
            g.lastTap = now;
          }
          return;
        }
        if (!g.pinching && g.scale <= 1.01) {
          if (gesture.dy > DISMISS_DISTANCE || gesture.vy > DISMISS_VELOCITY) {
            setDismissCount((n) => n + 1);
            return;
          }
          Animated.spring(drop, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
        }
        if (g.scale <= 1.01) move(1, 0, 0, true);
      },
    });
  }, [boxWidth, boxHeight, photoW, photoH, scale, x, y, drop]);

  return (
    <View
      {...responder.panHandlers}
      onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
    >
      <Animated.View
        pointerEvents="none"
        style={{ transform: [{ translateX: x }, { translateY: Animated.add(y, drop) }, { scale }] }}
      >
        <Image
          source={{ uri }}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
          onLoad={(e) => {
            const { width, height } = e.nativeEvent.source;
            if (width > 0 && height > 0) setAspect(width / height);
          }}
          style={{ width: photo.width, height: photo.height }}
        />
      </Animated.View>
    </View>
  );
}
