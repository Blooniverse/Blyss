// The media player: the core of components/shared/ with every control, for videos, audio, images and texts.
import { MediaPlayer } from "../shared/mediaPlayer.js";

customElements.define("component-media-player", class extends MediaPlayer {});
