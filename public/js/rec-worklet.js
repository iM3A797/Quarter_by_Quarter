// Quarter by Quarter · the microphone on the audio thread (load rec-core.js into the worklet first)
'use strict';

class RecWorklet extends AudioWorkletProcessor {
  constructor() {
    super();
    this.core = new globalThis.RecCore(sampleRate, (m) => this.port.postMessage(m, m.pcm ? [m.pcm.buffer] : []));
    this.port.onmessage = (e) => this.core.tell(e.data);
  }
  process(inputs) { this.core.push(inputs[0]); return !this.core.done; }
}
registerProcessor('rec-worklet', RecWorklet);
