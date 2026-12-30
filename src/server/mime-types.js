const mimeTypes = {
  ".css": "text/css; charset=utf-8", ".gif": "image/gif", ".html": "text/html; charset=utf-8",
  ".avif": "image/avif", ".ico": "image/x-icon", ".jpeg": "image/jpeg", ".jpg": "image/jpeg",
  ".md": "text/markdown; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jsonld": "application/ld+json",
  ".mjs": "text/javascript; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8", ".webp": "image/webp", ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  // The media of the players, with their subtitles and the parts of their streams.
  ".aac": "audio/aac", ".flac": "audio/flac", ".m3u8": "application/vnd.apple.mpegurl", ".m4a": "audio/mp4",
  ".m4s": "video/iso.segment", ".m4v": "video/mp4", ".mov": "video/quicktime", ".mp3": "audio/mpeg",
  ".mp4": "video/mp4", ".mpd": "application/dash+xml", ".oga": "audio/ogg", ".ogg": "audio/ogg", ".ogv": "video/ogg",
  ".opus": "audio/ogg", ".ts": "video/mp2t", ".vtt": "text/vtt; charset=utf-8", ".wav": "audio/wav",
  ".weba": "audio/webm", ".webm": "video/webm"
};
export function contentTypeFor(extension) {
  return mimeTypes[extension.toLowerCase()] ?? "application/octet-stream";
}
