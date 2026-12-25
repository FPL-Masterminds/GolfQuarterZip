"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductGarmentPlate } from "@/components/ProductGarmentPlate";
import { LOOK_IMAGE_SIZE, type ResolvedLook } from "@/data/looks";
import { formatProductPrice } from "@/lib/price";
import { useMarket } from "@/lib/market/context";
import { marketPath } from "@/lib/market/paths";
import { ProductDetail } from "./ProductDetail";
import { initialFigureStyle, useRunwayMotion } from "./useRunwayMotion";
import styles from "./Runway.module.css";

const SHEET_QUERY = "(max-width: 1023px)";
const DRAG_THRESHOLD = 8;
const WHEEL_THRESHOLD = 50;
const WHEEL_GAP_MS = 180;

interface RunwayState {
  active: number;
  /** True once the front golfer has stopped walking, which is when pins can be used. */
  settled: boolean;
  panelOpen: boolean;
  /** Stays set after closing so the panel keeps its contents while it slides away. */
  selected: { look: number; pinId: string };
}

type RunwayAction =
  | { type: "moved"; active: number }
  | { type: "dragStarted" }
  | { type: "settled" }
  | { type: "opened"; pinId: string }
  | { type: "closed" };

function reducer(state: RunwayState, action: RunwayAction): RunwayState {
  switch (action.type) {
    case "moved":
      return { ...state, active: action.active, settled: false, panelOpen: false };
    case "dragStarted":
      return { ...state, settled: false, panelOpen: false };
    case "settled":
      return { ...state, settled: true };
    case "opened":
      return { ...state, panelOpen: true, selected: { look: state.active, pinId: action.pinId } };
    case "closed":
      return { ...state, panelOpen: false };
    default: {
      const unhandled: never = action;
      return unhandled;
    }
  }
}

function subscribeToSheet(onChange: () => void) {
  const query = window.matchMedia(SHEET_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const pad = (value: number) => String(value).padStart(2, "0");

interface PointerTrack {
  id: number;
  startX: number;
  lastX: number;
  lastTime: number;
  speed: number;
  dragging: boolean;
}

export function Runway({ looks }: { looks: ResolvedLook[] }) {
  const market = useMarket();
  const count = looks.length;
  const [state, dispatch] = useReducer(reducer, {
    active: 0,
    settled: true,
    panelOpen: false,
    selected: { look: 0, pinId: looks[0].pins[0].id },
  });
  const { active, settled, panelOpen, selected } = state;
  const look = looks[active];
  const selectedPin =
    looks[selected.look].pins.find((pin) => pin.id === selected.pinId) ??
    looks[selected.look].pins[0];

  const headingId = useId();
  const sceneRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pointer = useRef<PointerTrack | null>(null);
  const suppressClick = useRef(false);

  const isSheet = useSyncExternalStore(
    subscribeToSheet,
    () => window.matchMedia(SHEET_QUERY).matches,
    () => false,
  );

  const onSettled = useCallback(() => dispatch({ type: "settled" }), []);
  const { registerFigure, moveBy, moveToIndex, drag, focusOn } = useRunwayMotion(count, onSettled);

  const startStyles = useMemo(
    () => looks.map((_, index) => initialFigureStyle(index, count)),
    [looks, count],
  );

  /** Pins are switched off while walking, so hand their keyboard focus to the stage first. */
  const keepFocusOnStage = useCallback(() => {
    const focused = document.activeElement;
    if (sceneRef.current?.contains(focused) || detailRef.current?.contains(focused)) {
      sceneRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const step = useCallback(
    (direction: number) => {
      keepFocusOnStage();
      dispatch({ type: "moved", active: moveBy(direction) });
    },
    [keepFocusOnStage, moveBy],
  );

  const goTo = (index: number) => {
    if (index === active) return;
    keepFocusOnStage();
    dispatch({ type: "moved", active: moveToIndex(index) });
  };

  const open = (pinId: string, opener: HTMLElement) => {
    openerRef.current = opener;
    focusOn(active);
    dispatch({ type: "opened", pinId });
  };

  const close = () => {
    focusOn(null);
    dispatch({ type: "closed" });
    openerRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (panelOpen) closeRef.current?.focus({ preventScroll: true });
  }, [panelOpen, selected]);

  useEffect(() => {
    if (!panelOpen || !isSheet) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [panelOpen, isSheet]);

  // Sideways trackpad swipes. React's wheel listener is passive, and this one has to stop
  // the browser treating the gesture as "go back a page".
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    let travelled = 0;
    let lastTime = 0;
    let used = false;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (event.timeStamp - lastTime > WHEEL_GAP_MS) {
        travelled = 0;
        used = false;
      }
      lastTime = event.timeStamp;
      travelled += event.deltaX;
      if (!used && Math.abs(travelled) > WHEEL_THRESHOLD) {
        used = true;
        step(Math.sign(travelled));
      }
    };
    scene.addEventListener("wheel", onWheel, { passive: false });
    return () => scene.removeEventListener("wheel", onWheel);
  }, [step]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && panelOpen) {
      event.preventDefault();
      close();
      return;
    }
    if (panelOpen && isSheet) {
      if (event.key === "Tab") trapFocus(event);
      return;
    }
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  };

  const trapFocus = (event: KeyboardEvent<HTMLElement>) => {
    const items = detailRef.current?.querySelectorAll<HTMLElement>("a[href], button");
    if (!items?.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    if (event.button !== 0 || !event.isPrimary) return;
    pointer.current = {
      id: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      speed: 0,
      dragging: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const track = pointer.current;
    if (!track || track.id !== event.pointerId) return;
    const distance = event.clientX - track.startX;
    if (!track.dragging) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return;
      track.dragging = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      keepFocusOnStage();
      dispatch({ type: "dragStarted" });
    }
    const elapsed = event.timeStamp - track.lastTime;
    if (elapsed > 0) track.speed = (event.clientX - track.lastX) / elapsed;
    track.lastX = event.clientX;
    track.lastTime = event.timeStamp;
    drag(-distance / (event.currentTarget.clientWidth * 0.6));
  };

  const endPointer = (event: PointerEvent<HTMLDivElement>) => {
    const track = pointer.current;
    if (!track || track.id !== event.pointerId) return;
    pointer.current = null;
    if (!track.dragging) return;
    const share = (track.lastX - track.startX) / event.currentTarget.clientWidth;
    const cancelled = event.type === "pointercancel";
    const flicked = Math.abs(track.speed) > 0.35 && Math.sign(track.speed) === Math.sign(share);
    const shouldMove = !cancelled && (Math.abs(share) > 0.16 || flicked);
    dispatch({ type: "moved", active: moveBy(shouldMove ? -Math.sign(share) : 0) });
  };

  const onSceneClick = (event: MouseEvent<HTMLDivElement>) => {
    if (suppressClick.current) {
      suppressClick.current = false;
      event.stopPropagation();
      event.preventDefault();
      return;
    }
    if (panelOpen && !(event.target as Element).closest("button")) close();
  };

  return (
    <section
      className={styles.runway}
      style={{ "--tone": look.tone } as CSSProperties}
      aria-label="Shop the look runway"
      onKeyDown={onKeyDown}
    >
      <div className={styles.stage}>
        <div
          ref={sceneRef}
          className={styles.scene}
          tabIndex={-1}
          data-open={panelOpen}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onClickCapture={onSceneClick}
        >
          <div className={styles.floor} aria-hidden="true" />
          <span key={look.id} className={styles.numeral} aria-hidden="true">
            {active + 1}
          </span>

          <div className={styles.intro}>
            <p className={styles.eyebrow}>The runway</p>
            <h1 className={styles.title}>The golf quarter zip, worn well.</h1>
            <p className={styles.lede}>
              Seven complete looks. Choose a pin to shop a real quarter zip in that style.
            </p>
          </div>

          {looks.map((item, index) => {
            const isActive = index === active;
            const usable = isActive && settled;
            return (
              <div
                key={item.id}
                ref={(element) => registerFigure(index, element)}
                className={styles.figure}
                style={startStyles[index]}
              >
                <span className={styles.shadow} aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image.src}
                  srcSet={`${item.image.srcSmall} 480w, ${item.image.src} 900w`}
                  sizes="(max-width: 1023px) 60vw, 420px"
                  width={LOOK_IMAGE_SIZE.width}
                  height={LOOK_IMAGE_SIZE.height}
                  alt={isActive ? item.image.alt : ""}
                  draggable={false}
                  decoding="async"
                  loading={index === 0 ? "eager" : "lazy"}
                  fetchPriority={index === 0 ? "high" : "low"}
                />
                {!isActive && (
                  <button
                    type="button"
                    className={styles.bringForward}
                    tabIndex={-1}
                    aria-label={`Show look ${index + 1}, ${item.name}`}
                    onClick={() => goTo(index)}
                  />
                )}
                <div className={styles.pins} data-live={usable} inert={!usable}>
                  {item.pins.map((pin, pinIndex) => {
                    const isSelected = isActive && panelOpen && selected.pinId === pin.id;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        className={styles.pin}
                        style={
                          {
                            left: `${pin.x}%`,
                            top: `${pin.y}%`,
                            "--order": pinIndex,
                          } as CSSProperties
                        }
                        data-selected={isSelected}
                        aria-expanded={isSelected}
                        aria-label={`Shop this style: ${pin.garment}, ${pin.product.brandName} ${pin.product.name}, ${formatProductPrice(pin.product)}`}
                        onClick={(event) => open(pin.id, event.currentTarget)}
                      >
                        <span className={styles.dot} />
                        <span className={styles.tip}>
                          {pin.garment}
                          <span>
                            {pin.product.brandName}, {formatProductPrice(pin.product)}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <p className={styles.stamp}>Styling image</p>
        </div>

        <div className={styles.controls}>
          <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous look">
            <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <ol className={styles.ticks}>
            {looks.map((item, index) => (
              <li key={item.id} data-active={index === active}>
                <button
                  type="button"
                  aria-label={`Look ${index + 1}, ${item.name}`}
                  aria-current={index === active ? "true" : undefined}
                  onClick={() => goTo(index)}
                >
                  <span className={styles.tickNumber}>{pad(index + 1)}</span>
                  <span className={styles.tickName}>{item.name}</span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next look">
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={styles.side}>
        <div key={look.id} className={styles.lookPanel} inert={panelOpen}>
          <p className={styles.eyebrow}>
            {look.occasion}
            <span>
              {pad(active + 1)} / {pad(count)}
            </span>
          </p>
          <h2 className={styles.lookName}>{look.name}</h2>
          <p className={styles.note}>{look.note}</p>
          <ul className={styles.items}>
            {look.pins.map((pin) => (
              <li key={pin.id}>
                <button
                  type="button"
                  className={styles.item}
                  onClick={(event) => open(pin.id, event.currentTarget)}
                >
                  <span className={styles.thumb} aria-hidden="true">
                    <ProductGarmentPlate
                      product={pin.product}
                      initialColorway={pin.colorway}
                      interactive={false}
                      compact
                    />
                  </span>
                  <span className={styles.itemText}>
                    <span className={styles.brand}>{pin.product.brandName}</span>
                    <span className={styles.itemName}>{pin.product.name}</span>
                    <span className={styles.itemMeta}>
                      {formatProductPrice(pin.product)}
                      <span>Shop this style</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Link href={marketPath(look.collection.href, market)} className={styles.textLink}>
            {look.collection.label}
            <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </Link>
          <p className={styles.honesty}>
            Styling images are AI-generated to show the look. They are not photographs of the
            products listed.
          </p>
        </div>

        <div className={styles.scrim} data-open={panelOpen} onClick={close} aria-hidden="true" />
        <div
          ref={detailRef}
          className={styles.detail}
          data-open={panelOpen}
          role="dialog"
          aria-modal={isSheet || undefined}
          aria-labelledby={headingId}
          inert={!panelOpen}
        >
          <ProductDetail pin={selectedPin} headingId={headingId} closeRef={closeRef} onClose={close} />
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {settled ? `Look ${active + 1} of ${count}: ${look.name}` : ""}
      </p>
    </section>
  );
}
