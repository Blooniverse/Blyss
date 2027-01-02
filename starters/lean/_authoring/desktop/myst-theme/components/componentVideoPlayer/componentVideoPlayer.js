// The video player: the core of components/shared/ with the controls of its template.
import { MediaPlayer } from "../shared/mediaPlayer.js";

customElements.define("component-video-player", class extends MediaPlayer {});
