import { afterEach, expect, it, vi } from 'vitest';
import { startMusicLoop } from '../src/audio/musicLoop';
class AudioStub extends EventTarget {
 paused=true; currentTime=0;volume=1;loop=false;
 play=vi.fn(async()=>{this.paused=false;});
 pause=vi.fn(()=>{this.paused=true;});
}
afterEach(()=>vi.useRealTimers());
it('attempts playback immediately, recovers from blocked autoplay on a gesture',async()=>{
 const audio=new AudioStub(),gestures=new EventTarget();
 audio.play.mockRejectedValueOnce(new Error('NotAllowedError'));
 const state=vi.fn();const stop=startMusicLoop(audio,gestures,state);
 await Promise.resolve();await Promise.resolve();
 expect(audio.play).toHaveBeenCalledTimes(1);expect(audio.loop).toBe(false);
 gestures.dispatchEvent(new Event('pointerdown'));await Promise.resolve();
 expect(audio.play).toHaveBeenCalledTimes(2);expect(audio.paused).toBe(false);
 stop();
});
it('waits a full second at the end and interactions cannot skip the loop gap',async()=>{
 vi.useFakeTimers();const audio=new AudioStub(),gestures=new EventTarget();const state=vi.fn();
 const stop=startMusicLoop(audio,gestures,state);await Promise.resolve();
 audio.paused=true;audio.currentTime=58;audio.dispatchEvent(new Event('ended'));
 expect(audio.currentTime).toBe(0);expect(state).toHaveBeenLastCalledWith('gap');
 gestures.dispatchEvent(new Event('pointerdown'));await vi.advanceTimersByTimeAsync(999);
 expect(audio.play).toHaveBeenCalledTimes(1);
 await vi.advanceTimersByTimeAsync(1);expect(audio.play).toHaveBeenCalledTimes(2);
 stop();
});
it('cancels the restart timer and gesture listeners on cleanup',async()=>{
 vi.useFakeTimers();const audio=new AudioStub(),gestures=new EventTarget();
 const stop=startMusicLoop(audio,gestures);await Promise.resolve();
 audio.paused=true;audio.dispatchEvent(new Event('ended'));stop();
 await vi.advanceTimersByTimeAsync(2000);gestures.dispatchEvent(new Event('pointerdown'));
 expect(audio.play).toHaveBeenCalledTimes(1);expect(audio.pause).toHaveBeenCalledTimes(1);
});
