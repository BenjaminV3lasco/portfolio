import { useLanguage } from "../i18n/Language.jsx";
import React, { useEffect, useRef, useState } from "react";
import { Film, Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import "./RetroVideo.css";

function timestamp(seconds) {
  const whole = Math.max(0, Math.floor(seconds || 0));
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

export function RetroVideo({ project }) {
  const { t } = useLanguage();
  const frame = useRef(null);
  const media = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(1);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  async function togglePlay() {
    const video = media.current;
    if (!video.paused) { video.pause(); return; }
    try {
      setMessage("");
      if (video.error) video.load();
      await video.play();
    } catch (error) {
      if (error.name !== "AbortError") setMessage("No se pudo reproducir el video.");
    }
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === frame.current) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await frame.current.requestFullscreen();
      else if (media.current.webkitEnterFullscreen) media.current.webkitEnterFullscreen();
      else setMessage("Pantalla completa no disponible.");
    } catch { setMessage("Pantalla completa no disponible."); }
  }
  const playLabel = playing ? "Pausar" : "Reproducir";
  const muteLabel = muted || volume === 0 ? "Activar sonido" : "Silenciar";
  const fullLabel = fullscreen ? "Salir de pantalla completa" : "Pantalla completa";
  const progress = duration ? Math.min(100, time / duration * 100) : 0;

  return <section className="retro-video" ref={frame} aria-label={t("Reproductor de {project}", { project: project.title })}>
    <div className="rv-head" aria-hidden="true"><Film size={14} /><span>{project.video.split("/").pop()}</span><i className={playing ? "is-playing" : ""} /></div>
    <div className="rv-screen">
      <video ref={media} muted={muted} playsInline preload="metadata" poster={project.image}
        src={project.video} aria-label={t("Video de {project}", { project: project.title })} onClick={togglePlay}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onTimeUpdate={e => setTime(e.currentTarget.currentTime)}
        onDurationChange={e => setDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onVolumeChange={e => { setMuted(e.currentTarget.muted); setVolume(e.currentTarget.volume); }}
        onError={() => setMessage("No se pudo cargar el video.")} />
    </div>
    <div className="rv-deck">
      <input className="rv-seek" type="range" min="0" max={duration || 1} step="0.1"
        value={Math.min(time, duration)} disabled={!duration} aria-label={t("Posición del video")}
        aria-valuetext={t("{time} de {duration}", { time: timestamp(time), duration: timestamp(duration) })} style={{ "--rv-fill": progress + "%" }}
        onChange={e => { const seconds = Number(e.target.value); media.current.currentTime = seconds; setTime(seconds); }} />
      <div className="rv-transport">
        <button className="rv-play" type="button" title={t(playLabel)} aria-label={t(playLabel)} onClick={togglePlay}>
          {playing ? <Pause /> : <Play />}</button>
        <span className="rv-clock">{timestamp(time)} <span>/ {timestamp(duration)}</span></span>
        <button type="button" title={t(muteLabel)} aria-label={t(muteLabel)} onClick={() => {
          const video = media.current;
          if (video.volume === 0) { video.volume = 1; video.muted = false; } else video.muted = !video.muted;
        }}>{muted || !volume ? <VolumeX /> : <Volume2 />}</button>
        <input className="rv-level" type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume}
          aria-label={t("Volumen del video")} style={{ "--rv-fill": (muted ? 0 : volume * 100) + "%" }}
          onChange={e => { const v = Number(e.target.value); media.current.volume = v; media.current.muted = v === 0; }} />
        <button type="button" title={t(fullLabel)} aria-label={t(fullLabel)} onClick={toggleFullscreen}>{fullscreen ? <Minimize /> : <Maximize />}</button>
      </div>
    </div>
    {message && <p className="rv-error" role="status">{t(message)} <a href={project.video} target="_blank" rel="noreferrer">{t("Abrir video")}</a></p>}
  </section>;
}
