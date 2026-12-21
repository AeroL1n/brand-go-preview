'use strict';
// The AE source uses eight raster cards and two nested, mirrored comps.
// Replay its position, anchor, scale, rotation and opacity samples at 60 Hz.
window.festivalKoi = (() => {
  const base = new URL('./', document.currentScript.src).href;
  const original = { left: '新春快乐', right: '马力全开' };
  // Match the parent comp's AE time remap by aligning its rendered alpha
  // at 30 fps with the nested compositions' 60 Hz transform samples.
  const heroFrames = [0, 5, 11, 16, 21, 26, 30, 35, 39, 43, 47, 51, 55, 59, 62, 65, 69, 72, 75, 77, 80, 83, 85, 88, 90, 93, 95, 97, 99, 101, 103, 105, 107, 109, 111, 113, 114, 116, 118, 119, 121, 122, 124, 125, 127, 128, 129, 131, 132, 133, 134, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 150, 151, 152, 153, 153, 154, 155, 156, 156, 157, 157, 158, 159, 159, 160, 161, 161, 162, 163, 164, 165, 166, 167, 167, 169, 170, 171, 172, 173, 174, 175, 177, 178, 180, 181, 183, 185, 186, 188, 190, 192, 195, 197, 200, 202, 205, 209, 212, 216, 221, 226, 232, 239, 246];
  const images = {};
  const cache = new Map();
  let tracks, loading;
  function load() {
    if (!loading) {
      const names = ['fish', 'glow', 'l1','l2','l3','l4','r1','r2','r3','r4'];
      loading = Promise.all([
        fetch(base+'tracks.json').then(response => response.json()),
        ...names.map(name => {
          const image = images[name] = new Image();
          image.src = base + name + '.png';
          return image.decode();
        })
      ]).then(([data]) => { tracks = data; }).catch(error => { loading = null; throw error; });
    }
    return loading;
  }
  function sprite(key, w, h, draw) {
    if (cache.has(key)) return cache.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext('2d'));
    if (cache.size >= 32) cache.delete(cache.keys().next().value);
    cache.set(key, canvas);
    return canvas;
  }
  function fish({ fishShape, fishColor }) {
    if (fishShape === 'original' && !fishColor) return images.fish;
    return sprite('fish'+fishShape+fishColor, 250, 212, c => {
      if (fishShape === 'fan') {
        const paint = c.createLinearGradient(80,184,165,60);
        paint.addColorStop(0,'#ffe1ae');
        paint.addColorStop(.48,'#ff907b');
        paint.addColorStop(1,'#ff354f');
        c.fillStyle = paint;
        c.fill(new Path2D('M100 119 C82 136 57 125 32 151 Q53 147 55 154 Q66 164 91 143 Q62 173 69 196 Q72 188 89 179 C108 169 91 144 104 119Z'));
        c.fill(new Path2D('M145 92 C135 113 113 121 114 146 C136 135 147 119 145 92 M150 68 Q126 46 95 64 Q117 69 126 83Z'));
      }
      c.drawImage(images.fish,0,0);
      if (!fishColor) return;
      // Carry over the original warm highlights and the alpha around the fins.
      const target = fishColor.slice(1).match(/../g).map(n => parseInt(n,16));
      const pixels = c.getImageData(0,0,250,212);
      const p = pixels.data;
      for (let i=0;i<p.length;i+=4) {
        if (!p[i+3]) continue;
        const light = Math.max(0, (p[i+1]-48)/207);
        for (let k=0;k<3;k++) p[i+k]=target[k]*(1-light)+[255,244,204][k]*light;
      }
      c.putImageData(pixels,0,0);
    });
  }
  function card(options, side, index) {
    const letter = Array.from(options[side])[index];
    if (!letter) return null;
    const { paperColor } = options;
    if (!paperColor && original[side][index] === letter)
      return images[side[0]+(index+1)];
    return sprite('card'+paperColor+letter,204,204,c => {
      c.scale(2,2);
      c.translate(51,51);
      const color = paperColor || '#FF4F65';
      const bright = parseInt(color.slice(1),16);
      const light = ((bright >> 16)*.3 + ((bright>>8)&255)*.59 + (bright&255)*.11)>178;
      const ink = light ? '#81391D' : '#FFE1A3';
      c.save();
      c.rotate(Math.PI/4);
      function shape(margin) {
        c.beginPath();
        const r = 35-margin;
        c.roundRect(-r,-r,2*r,2*r,4);
      }
      shape(0);
      c.fillStyle=color;
      c.fill();
      const shine=c.createLinearGradient(-22,-35,24,38);
      shine.addColorStop(0,'rgba(255,230,164,.32)');
      shine.addColorStop(.55,'rgba(255,194,67,0)');
      shine.addColorStop(1,'rgba(125,22,7,.16)');
      c.fillStyle=shine;
      c.fill();
      shape(4);
      c.strokeStyle=ink;
      c.lineWidth=1.7;
      c.stroke();
      c.restore();
      c.font='bold 41px "Kaiti SC", STKaiti, KaiTi, serif';
      c.textAlign='center';
      c.textBaseline='middle';
      c.fillStyle=ink;
      c.fillText(letter,0,2,44);
    });
  }
  function draw(canvas, area, time, options, glowCanvas) {
    const c = canvas.getContext('2d');
    c.clearRect(0,0,canvas.width,canvas.height);
    const hero = area === 'hero';
    const index = Math.min(119, Math.floor(time*30));
    const mix = time*30 - index;
    const frame = hero ? Math.round(heroFrames[index]*(1-mix) + (heroFrames[index+1] ?? 256)*mix) : Math.floor(time*60);
    c.save();
    c.translate(0,hero?16:9);
    c.scale(786/720,786/720);
    c.beginPath();
    c.rect(0,0,720,hero?300:212);
    c.clip();
    const koi = fish(options);
    function layer(index,image) {
      const [start, samples] = tracks[index];
      const values = samples[frame-start];
      if (!values || !image) return;
      const [x,y,ax,ay,sx,sy,angle,opacity] = values;
      c.save();
      // Keep the outer characters within the frame during the slow hold.
      // Ease back to the original offscreen entry and exit positions.
      const inset = image === koi ? 0 : 15*Math.max(0,1-Math.abs(frame-151)/33);
      c.translate(x-inset,y);
      c.rotate(angle*Math.PI/180);
      const fit = image === koi ? 1 : 1 - .065*inset/15;
      c.scale(sx*fit/100,sy*fit/100);
      c.globalAlpha = opacity/100;
      if (image === koi) c.drawImage(image,-ax,-ay);
      else {
        c.shadowColor = 'rgba(255,177,76,.5)';
        c.shadowBlur = 12;
        c.drawImage(image,-ax,-ay,102,102);
      }
      c.restore();
    }
    if (hero) {
      for (const side of ['right','left']) {
        const left = side==='left';
        const offset = left?0:5;
        c.save();
        if (left) { c.translate(720,0); c.scale(-1,1); }
        for (let i=3;i>=0;i--) layer(offset+i+1,card(options,side,i));
        layer(offset,koi);
        c.restore();
      }
    } else {
      const f = Math.min(59,Math.floor(time*24));
      // Only the light uses screen blending. Posters and transparent exports
      // without a separate light surface keep both elements on the same canvas.
      const light = glowCanvas ? glowCanvas.getContext('2d') : c;
      if (glowCanvas) {
        light.clearRect(0,0,glowCanvas.width,glowCanvas.height);
        light.save();
        light.setTransform(c.getTransform());
      }
      light.drawImage(images.glow,f%6*360,Math.floor(f/6)*106,360,106,0,0,720,212);
      if (glowCanvas) light.restore();
      layer(11,koi);
      layer(10,koi);
    }
    c.restore();
  }
  function poster(canvas, options) {
    const c = canvas.getContext('2d');
    c.clearRect(0,0,canvas.width,canvas.height);
    c.save();
    c.translate(canvas.width/2,canvas.height/2);
    c.rotate(.24);
    c.drawImage(fish(options),-192,-171,380,322);
    c.restore();
  }
  return { original, load, draw, poster, get ready(){return !!tracks;} };
})();
