/**
 * Les images YouTube Music / Google (lh3.googleusercontent.com, yt3...) se redimensionnent via la fin de l'URL
 * (=w544-h544-...). On demande ici une image CARRÉE et nette : Google la recadre lui-même
 * autour du sujet ("-p"), comme le fait YouTube Music. Les autres URLs ne sont pas modifiées.
 */
export function headerImageUrl(url?: string | null, size = 1080): string | undefined {
  if (!url) return undefined;
  if (/(googleusercontent\.com|ggpht\.com)/.test(url) && /=[wsh]\d+/.test(url)) {
    return url.replace(/=[^=]*$/, `=w${size}-h${size}-p-l90-rj`);
  }
  return url;
}
