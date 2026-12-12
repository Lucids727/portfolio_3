"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Eraser, PenTool, RotateCcw, Type } from "lucide-react";
import type { GuestbookEntry } from "@/lib/store";

function formatRelative(ts: number): string {
  const diffMin = Math.max(1, Math.floor((Date.now() - ts) / 60_000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  return `${diffD}d ago`;
}

export function GuestbookSection() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [mode, setMode] = useState<"words" | "drawing">("words");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [inkColor, setInkColor] = useState<"#1A1517" | "#E06C8E">("#E06C8E");
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [hasDrawn, setHasDrawn] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [eraserPx, setEraserPx] = useState(16);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    fetch("/api/guestbook")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { entries?: GuestbookEntry[] } | null) => {
        if (data?.entries) setEntries(data.entries);
      })
      .catch(() => {});
  }, []);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const updateSketchCursor = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "touch") return;
    const canvas = canvasRef.current;
    const cursorEl = cursorRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    if (cursorEl) {
      cursorEl.style.transform = `translate3d(${relX}px, ${relY}px, 0) translate(-50%, -50%)`;
    }
    const scaledEraser = Math.max(14, Math.round((14 / canvas.width) * rect.width));
    if (scaledEraser !== eraserPx) {
      setEraserPx(scaledEraser);
    }
    if (!cursorVisible) {
      setCursorVisible(true);
    }
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    updateSketchCursor(e);
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 14;
      ctx.strokeStyle = "#000000";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = 3;
      ctx.strokeStyle = inkColor;
    }
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.stroke();
    if (tool === "pen") {
      setHasDrawn(true);
    }
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    updateSketchCursor(e);
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (tool === "pen") {
      setHasDrawn(true);
    }
  };

  const endDraw = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.globalCompositeOperation = "source-over";
    if (tool === "eraser") {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let anyInk = false;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] > 0) {
          anyInk = true;
          break;
        }
      }
      setHasDrawn(anyInk);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedMsg = message.trim();
    if (trimmedMsg.length > 140) {
      setErrorMsg("message must be 140 characters or fewer.");
      return;
    }

    const drawingData =
      hasDrawn && canvasRef.current ? canvasRef.current.toDataURL("image/png") : "";

    if (!trimmedMsg && !drawingData) {
      setErrorMsg("write a note or draw something first.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          message: trimmedMsg,
          drawing: drawingData,
        }),
      });
      const json = (await res.json()) as { entry?: GuestbookEntry; error?: string };
      if (!res.ok) {
        setErrorMsg(json.error || "could not sign right now.");
      } else if (json.entry) {
        setEntries((prev) => [json.entry!, ...prev]);
        setMessage("");
        clearCanvas();
        setSuccessMsg("signed the wall!");
        setTimeout(() => setSuccessMsg(null), 2500);
      }
    } catch {
      setErrorMsg("network error, please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="guestbook"
      className="cv-auto relative z-20 mx-auto w-full max-w-[840px] px-5 pt-16 pb-20 sm:px-8 sm:pt-24"
    >
      <div className="mb-10 flex items-end justify-between border-b border-[#E06C8E]/20 pb-4">
        <div>
          <p className="font-mono-label text-xs tracking-[0.18em] text-[#B83E64] uppercase">
            芳名録 · sign the wall
          </p>
          <h2 className="font-display mt-1 text-5xl font-extrabold tracking-tight text-[#1A1517] sm:text-6xl">
            guestbook<span className="text-[#E06C8E]">.</span>
          </h2>
        </div>
        <span className="font-mono-label hidden text-xs text-[#5C4F54] sm:inline">
          max 140 chars + sketch
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="shoji-card rounded-3xl p-5 md:sticky md:top-6 md:col-span-5"
        >
          <div className="mb-4 flex rounded-full border border-[#E06C8E]/25 bg-[#FAF7F8] p-1">
            <button
              type="button"
              onClick={() => setMode("words")}
              className={`font-mono-label flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-xs transition ${
                mode === "words"
                  ? "bg-[#1A1517] text-white"
                  : "text-[#5C4F54] hover:text-[#1A1517]"
              }`}
            >
              <Type className="h-3.5 w-3.5" />
              <span>words</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("drawing")}
              className={`font-mono-label flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full py-1.5 text-xs transition ${
                mode === "drawing"
                  ? "bg-[#1A1517] text-white"
                  : "text-[#5C4F54] hover:text-[#1A1517]"
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>drawing</span>
            </button>
          </div>

          <label className="block">
            <span className="font-mono-label text-[11px] text-[#5C4F54]">
              name (optional)
            </span>
            <input
              type="text"
              maxLength={32}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="anonymous"
              className="mt-1.5 w-full rounded-2xl border border-[#E06C8E]/25 bg-white/90 px-3.5 py-2 text-sm text-[#1A1517] placeholder:text-[#5C4F54]/55 focus:border-[#B83E64] focus:outline-none"
            />
          </label>

          {mode === "words" ? (
            <label className="mt-3.5 block">
              <div className="font-mono-label flex justify-between text-[11px] text-[#5C4F54]">
                <span>note</span>
                <span>{message.length}/140</span>
              </div>
              <textarea
                rows={3}
                maxLength={140}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="say hi, drop a car pick, or leave a note..."
                className="mt-1.5 w-full resize-none rounded-2xl border border-[#E06C8E]/25 bg-white/90 px-3.5 py-2.5 text-sm text-[#1A1517] placeholder:text-[#5C4F54]/55 focus:border-[#B83E64] focus:outline-none"
              />
            </label>
          ) : (
            <div className="mt-3.5">
              <div className="font-mono-label mb-1.5 flex items-center justify-between text-[11px] text-[#5C4F54]">
                <span>sketch pad</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="sakura ink"
                    aria-pressed={tool === "pen" && inkColor === "#E06C8E"}
                    onClick={() => {
                      setInkColor("#E06C8E");
                      setTool("pen");
                    }}
                    className={`h-4 w-4 cursor-pointer rounded-full bg-[#E06C8E] ring-offset-2 ${
                      tool === "pen" && inkColor === "#E06C8E" ? "ring-2 ring-[#B83E64]" : ""
                    }`}
                  />
                  <button
                    type="button"
                    aria-label="sumi black ink"
                    aria-pressed={tool === "pen" && inkColor === "#1A1517"}
                    onClick={() => {
                      setInkColor("#1A1517");
                      setTool("pen");
                    }}
                    className={`h-4 w-4 cursor-pointer rounded-full bg-[#1A1517] ring-offset-2 ${
                      tool === "pen" && inkColor === "#1A1517" ? "ring-2 ring-[#1A1517]" : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setTool((prev) => (prev === "eraser" ? "pen" : "eraser"))}
                    aria-label="eraser tool"
                    aria-pressed={tool === "eraser"}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 transition ${
                      tool === "eraser"
                        ? "bg-[#1A1517] text-white"
                        : "text-[#5C4F54] hover:text-[#B83E64]"
                    }`}
                  >
                    <Eraser className="h-3 w-3" />
                    <span>eraser</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    aria-label="clear drawing"
                    className="inline-flex cursor-pointer items-center gap-1 text-[#5C4F54] hover:text-[#B83E64]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>clear</span>
                  </button>
                </div>
              </div>
              <div className="relative overflow-hidden rounded-2xl border border-[#E06C8E]/30 bg-white">
                <canvas
                  ref={canvasRef}
                  width={280}
                  height={140}
                  onPointerEnter={updateSketchCursor}
                  onPointerDown={startDraw}
                  onPointerMove={moveDraw}
                  onPointerUp={endDraw}
                  onPointerCancel={endDraw}
                  onPointerLeave={() => {
                    endDraw();
                    setCursorVisible(false);
                  }}
                  className="sketch-canvas block h-[140px] w-full touch-none bg-white"
                />
                <div
                  ref={cursorRef}
                  aria-hidden="true"
                  style={{
                    width: tool === "eraser" ? `${eraserPx}px` : "10px",
                    height: tool === "eraser" ? `${eraserPx}px` : "10px",
                    backgroundColor:
                      tool === "eraser" ? "rgba(253, 239, 243, 0.55)" : inkColor,
                    border: tool === "eraser" ? "1.5px solid #1A1517" : "1.5px solid #FFFFFF",
                    boxShadow:
                      tool === "eraser"
                        ? "0 0 0 1.5px #FFFFFF, inset 0 0 0 1px rgba(255,255,255,0.75)"
                        : "0 0 0 1.5px #1A1517",
                  }}
                  className={`pointer-events-none absolute top-0 left-0 z-10 flex items-center justify-center rounded-full transition-opacity duration-75 ${
                    cursorVisible ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {tool === "eraser" && (
                    <span className="h-0.5 w-0.5 rounded-full bg-[#1A1517]" />
                  )}
                </div>
              </div>
              <input
                type="text"
                maxLength={140}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="optional caption (<=140 chars)"
                className="mt-2.5 w-full rounded-2xl border border-[#E06C8E]/25 bg-white/90 px-3.5 py-2 text-xs text-[#1A1517] placeholder:text-[#5C4F54]/55 focus:border-[#B83E64] focus:outline-none"
              />
            </div>
          )}

          {errorMsg && (
            <p role="alert" className="font-mono-label mt-3 text-xs text-rose-600">
              {errorMsg}
            </p>
          )}
          {successMsg && (
            <p role="status" className="font-mono-label mt-3 text-xs text-[#B83E64]">
              {successMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="font-mono-label mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1A1517] px-5 py-2.5 text-xs text-white transition hover:bg-[#B83E64] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>{submitting ? "signing..." : "sign the wall"}</span>
          </button>
        </form>

        {/* Entries Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-7">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="shoji-card flex flex-col justify-between rounded-3xl p-4"
            >
              <div>
                {entry.drawing && (
                  <div className="mb-3 overflow-hidden rounded-2xl border border-[#E06C8E]/20 bg-white p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={entry.drawing}
                      alt={`sketch by ${entry.name}`}
                      className="h-28 w-full object-contain"
                    />
                  </div>
                )}
                {entry.message && (
                  <p className="text-sm leading-relaxed text-[#1A1517]">
                    {entry.message}
                  </p>
                )}
              </div>

              <div className="font-mono-label mt-4 flex items-center justify-between border-t border-[#E06C8E]/15 pt-2.5 text-[11px] text-[#5C4F54]">
                <span className="truncate font-medium text-[#B83E64]">
                  {entry.name}
                </span>
                <span>{formatRelative(entry.createdAt)}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
