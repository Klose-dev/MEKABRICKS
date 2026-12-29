import { useEffect, useRef, useState } from 'react'
import { Play, Volume2, VolumeX } from 'lucide-react'
import { videos } from '../data/videos.js'
import { trackEvent } from '../lib/analytics.js'
import ImageWithFallback from './ui/ImageWithFallback.jsx'

function VideoCard({ video, c, title }) {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const playerRef = useRef(null)

  useEffect(() => {
    if (!playing) return
    playerRef.current?.play?.().catch(() => {})
  }, [playing])

  const startVideo = () => {
    setPlaying(true)
    trackEvent('video_play', { id: video.id })
  }

  return <article className="video-card">
    <div className="video-frame">
      {playing ? (
        <div className="video-player-shell">
          <video
            ref={playerRef}
            className="video-player"
            controls
            playsInline
            autoPlay
            muted={muted}
            preload="metadata"
            poster={video.poster}
            width={video.width}
            height={video.height}
            onEnded={() => trackEvent('video_complete', { id: video.id })}
          >
            <source src={video.src} type="video/mp4" />
            <a href={video.src} target="_blank" rel="noreferrer">{c('videoUnavailable')}</a>
          </video>
          <button
            type="button"
            className="video-mute-button"
            aria-label={muted ? (c('videoUnmute') || 'Unmute video') : (c('videoMute') || 'Mute video')}
            aria-pressed={muted}
            onClick={() => setMuted((value) => !value)}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
        </div>
      ) : (
        <button className="video-poster-button" type="button" onClick={startVideo} aria-label={`${c('playVideo')}: ${title}`}>
          <ImageWithFallback src={video.poster} alt={title} width={video.width} height={video.height} sizes="(max-width: 720px) 92vw, (max-width: 1150px) 46vw, 560px" />
          <span className="video-play-icon" aria-hidden="true"><Play size={26} fill="currentColor" /></span>
          <span className="video-play-label">{c('playVideo')}</span>
        </button>
      )}
    </div>
    <div className="video-card-copy">
      <h3>{title}</h3>
      <p>{c('videoCaptionPending')}</p>
    </div>
  </article>
}

function VideoSection({ c }) {
  if (!videos.length) return null
  return <section className="video-section" id="videos" aria-labelledby="video-title">
    <div className="site-wrap">
      <div className="section-heading">
        <div><p className="eyebrow">{c('videoKicker')}</p><h2 id="video-title">{c('videoTitle')}</h2></div>
        <p>{c('videoBody')}</p>
      </div>
      <div className="video-grid">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} c={c} title={c(video.titleKey)} />
        ))}
      </div>
    </div>
  </section>
}

export default VideoSection
