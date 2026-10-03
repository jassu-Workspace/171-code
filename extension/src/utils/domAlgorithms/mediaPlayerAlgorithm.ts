/**
 * mediaPlayerAlgorithm.ts — Streaming, Video & Audio Player Controller.
 *
 * Specializes in OTT and media platforms (YouTube, Netflix, Spotify, Twitch, Vimeo):
 * 1. Detects video/audio elements and playback frames.
 * 2. Extracts playback state (playing, paused, current time, total duration, volume).
 * 3. Maps scrub progress bars, CC subtitle buttons, fullscreen, and quality menus.
 */

export interface MediaPlayerContext {
  isMediaPlayer: boolean;
  isPlaying?: boolean;
  currentTime?: string;
  duration?: string;
  controlType?: 'play-pause' | 'scrub-bar' | 'volume' | 'subtitles' | 'fullscreen' | 'quality' | 'next';
  volumePercent?: number;
}

export function extractMediaPlayerContext(el: Element): MediaPlayerContext | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const playerContainer = typeof el.closest === 'function'
    ? el.closest(
        '.html5-video-player, [data-player], .video-js, .vjs-tech, .jwplayer, [class*="media-player" i], [class*="videoPlayer" i]'
      )
    : null;

  const aria = (el.getAttribute('aria-label') || '').toLowerCase();
  const title = (el.getAttribute('title') || '').toLowerCase();
  const cls = (el.className && typeof el.className === 'string' ? el.className : '').toLowerCase();

  const isPlayerControl =
    Boolean(playerContainer) ||
    cls.includes('ytp-') ||
    cls.includes('vjs-') ||
    aria.includes('play') ||
    aria.includes('pause') ||
    aria.includes('mute') ||
    aria.includes('volume') ||
    aria.includes('subtitle') ||
    aria.includes('fullscreen');

  if (!isPlayerControl) return null;

  let controlType: 'play-pause' | 'scrub-bar' | 'volume' | 'subtitles' | 'fullscreen' | 'quality' | 'next' | undefined;
  if (aria.includes('play') || aria.includes('pause') || cls.includes('play-button')) controlType = 'play-pause';
  else if (el.getAttribute('role') === 'slider' || cls.includes('progress-bar') || cls.includes('scrubber')) controlType = 'scrub-bar';
  else if (aria.includes('volume') || aria.includes('mute') || cls.includes('volume')) controlType = 'volume';
  else if (aria.includes('subtitle') || aria.includes('caption') || cls.includes('subtitles')) controlType = 'subtitles';
  else if (aria.includes('fullscreen') || cls.includes('fullscreen')) controlType = 'fullscreen';
  else if (aria.includes('setting') || aria.includes('quality') || cls.includes('settings')) controlType = 'quality';
  else if (aria.includes('next') || cls.includes('next-button')) controlType = 'next';

  // Extract Time Strings from player if available
  let currentTime: string | undefined;
  let duration: string | undefined;
  let isPlaying: boolean | undefined;

  if (playerContainer) {
    const timeEl = playerContainer.querySelector('.ytp-time-current, [class*="current-time" i]');
    if (timeEl) currentTime = (timeEl.textContent || '').trim();

    const durEl = playerContainer.querySelector('.ytp-time-duration, [class*="duration" i]');
    if (durEl) duration = (durEl.textContent || '').trim();

    const videoEl = playerContainer.querySelector('video') as HTMLVideoElement | null;
    if (videoEl) {
      isPlaying = !videoEl.paused;
    }
  }

  return {
    isMediaPlayer: true,
    isPlaying,
    currentTime: currentTime || undefined,
    duration: duration || undefined,
    controlType: controlType || undefined,
  };
}
