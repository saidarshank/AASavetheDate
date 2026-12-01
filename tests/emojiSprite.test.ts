import { expect, it } from 'vitest';
import { glyphPlacement } from '../src/private/emojiSprite';
it.each([[40,40],[25,60],[70,25]])('fits every painted pixel of a %ix%i glyph inside its safe envelope without clipping', (width,height)=>{
 const pixels=new Uint8ClampedArray(width*height*4);
 for(let y=2;y<height-2;y++)for(let x=2;x<width-2;x++)pixels[(y*width+x)*4+3]=255;
 const fit=glyphPlacement(pixels,width,height,64);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(pixels[(y*width+x)*4+3])for(const dx of [0,1])for(const dy of [0,1]){
  const px=fit.x+(x+dx)*fit.scale,py=fit.y+(y+dy)*fit.scale;
  expect(Math.hypot(px-32,py-32)).toBeLessThanOrEqual(31.00001);
 }
});
