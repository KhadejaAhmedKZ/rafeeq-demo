import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';

/** A vertical list you reorder by dragging (press and drag a row). Rows have a fixed height. */
export function DraggableList<K extends string | number>({
  order,
  onChange,
  rowHeight,
  gap = 8,
  renderRow,
  onDragState,
  disabled,
}: {
  order: K[];
  onChange: (next: K[]) => void;
  rowHeight: number;
  gap?: number;
  renderRow: (key: K, index: number, dragging: boolean) => React.ReactNode;
  onDragState?: (dragging: boolean) => void;
  disabled?: boolean;
}) {
  const step = rowHeight + gap;
  const [drag, setDrag] = useState<{ key: K; from: number; to: number } | null>(null);
  const dragY = useRef(new Animated.Value(0)).current;
  const pos = useRef(new Map<K, Animated.Value>()).current;
  order.forEach((k, i) => { if (!pos.has(k)) pos.set(k, new Animated.Value(i * step)); });

  const move = (arr: K[], from: number, to: number) => {
    const c = [...arr];
    const [x] = c.splice(from, 1);
    c.splice(to, 0, x);
    return c;
  };
  const shown = drag ? move(order, drag.from, drag.to) : order;

  // Slide the other rows into their new places while one is dragged.
  useEffect(() => {
    shown.forEach((k, i) => {
      if (drag && k === drag.key) return;
      Animated.spring(pos.get(k)!, { toValue: i * step, useNativeDriver: false, speed: 22, bounciness: 4 }).start();
    });
  }, [shown.join('|'), drag?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const state = useRef({ order, drag, step, disabled });
  state.current = { order, drag, step, disabled };

  const responders = useMemo(() => {
    const map = new Map<K, ReturnType<typeof PanResponder.create>>();
    order.forEach((k) => {
      map.set(k, PanResponder.create({
        onStartShouldSetPanResponder: () => !state.current.disabled,
        onMoveShouldSetPanResponder: () => !state.current.disabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          const from = state.current.order.indexOf(k);
          dragY.setValue(0);
          setDrag({ key: k, from, to: from });
          onDragState?.(true);
        },
        onPanResponderMove: (_, g) => {
          const { order: o, step: st } = state.current;
          const from = o.indexOf(k);
          dragY.setValue(g.dy);
          const to = Math.max(0, Math.min(o.length - 1, Math.round((from * st + g.dy) / st)));
          setDrag((d) => (d && d.to !== to ? { ...d, to } : d));
        },
        onPanResponderRelease: () => finish(k),
        onPanResponderTerminate: () => finish(k),
      }));
    });
    return map;
  }, [order.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  function finish(k: K) {
    const d = state.current.drag;
    const o = state.current.order;
    const from = o.indexOf(k);
    const to = d ? d.to : from;
    const next = move(o, from, to);
    pos.get(k)!.setValue(from * state.current.step + (dragY as any)._value);
    Animated.spring(pos.get(k)!, { toValue: to * state.current.step, useNativeDriver: false, speed: 22, bounciness: 4 }).start();
    setDrag(null);
    onDragState?.(false);
    if (from !== to) onChange(next);
  }

  return (
    <View style={{ height: order.length * step - gap }}>
      {order.map((k) => {
        const dragging = drag?.key === k;
        const top = dragging ? Animated.add(new Animated.Value(drag!.from * step), dragY) : pos.get(k)!;
        return (
          <Animated.View key={String(k)} {...responders.get(k)!.panHandlers}
            style={[st.row, { height: rowHeight, top, zIndex: dragging ? 10 : 1, transform: [{ scale: dragging ? 1.03 : 1 }] }, dragging && st.lifted]}>
            {renderRow(k, shown.indexOf(k), dragging)}
          </Animated.View>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  row: { position: 'absolute', left: 0, right: 0 },
  lifted: { shadowColor: '#4A2672', shadowOpacity: 0.25, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
});
