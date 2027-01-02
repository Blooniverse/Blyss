// The audio player: the core of components/shared/, which plays its items in an <audio> element, with the controls of
// its template.
import { MediaPlayer } from "../shared/mediaPlayer.js";

customElements.define("component-audio-player", class extends MediaPlayer {
  static element = "audio";
});
