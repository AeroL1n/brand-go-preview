/* Extracted rendering code from the in-workspace snowflow-preview.html.
 * Uses the confirmed 福降瑞雪 workbench preset in 交付/归档/福降瑞雪/工作台预设.json.
 * The source Demo remains independent. This adapter has no storage, transport, or export UI.
 */
window.createFestivalSnowRenderer = function (heroCanvas, linkCanvas) {
  'use strict';
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 512;
  const linkContext = linkCanvas.getContext('2d');
  const snowIntensity = {
    light: { particles: .72, flakes: .74, mist: .65, chunks: .78, grainSize: .93 },
    standard: { particles: 1, flakes: 1, mist: 1, chunks: 1, grainSize: 1 },
    dense: { particles: 1.15, flakes: 1.18, mist: 1.12, chunks: 1.10, grainSize: 1.025 },
  };
  const appearance = {
    hero: { intensity: snowIntensity.standard, flakeSize: 1, fallDensity: 1 },
    link: { intensity: snowIntensity.standard, flakeSize: 1, fallDensity: 1 },
  };
const context = canvas.getContext("2d", { alpha: true });
const W = canvas.width, H = canvas.height;
const linkDuration=3.5, videoFps=60;
const sourceDuration = 6;
const particleScale = 2;
const extraStreamCount=4;
const linkGroups = {
  "白卡积雪":[
    ["linkSnowEnabled","开启上沿积雪",1,0,1,1,"开关"],
    ["linkSnowMaterial","积雪方案",1,0,1,1,"积雪方案"],
    ["linkSnowYLong","长积雪上下",0,-8,8,.25,"px"],
    ["linkSnowLongScale","长积雪等比缩放",1,.5,1.25,.01,"%"],
    ["linkSnowYLeft","左侧小积雪上下",-1,-8,8,.25,"px"],
    ["linkSnowXLeft","左侧小积雪左右",0,-15,15,.25,"px"],
    ["linkSnowYMiddle","中间小积雪上下",0,-8,8,.25,"px"],
    ["linkSnowXMiddle","中间小积雪左右",0,-15,15,.25,"px"],
    ["linkSnowYRight","右侧小积雪上下",0,-8,8,.25,"px"],
    ["linkSnowXRight","右侧小积雪左右",0,-15,15,.25,"px"],
    ["linkSnowProfile","轮廓样式",0,0,4,1,"雪堆样式"],
    ["linkSnowRelief","起伏强弱",1,0,1.8,.05,"%"],
    ["linkSnowDensity","雪包疏密",1,.6,1.8,.05,"×"],
    ["linkSnowThickness","积雪厚度",1,.4,1.8,.05,"×"],
    ["linkSnowSettle","堆积时长",0.65,.25,1.2,.05,"秒"],
    ["linkSnowExitEnabled","开启向下退场",1,0,1,1,"开关"],
    ["linkSnowExitDelay","退场延时",0.2,0,1,.05,"秒"],
    ["linkSnowExitAdvance","提前收尾",0.50,0,.60,.01,"秒"],
    ["linkSnowExitDuration","下移时长",0.28,.2,1.5,.01,"秒"]
  ],
  "位置": [
    ["offsetY", "垂直位置", 15, -60, 60, 1, "px"]
  ],
  "播放与流线": [
    ["speed", "播放速度", 1, .4, 2, .05, "×"],
    ["streamCount", "流线数量", 2, 2, 2+extraStreamCount, 1, "条"],
    ["orbitAmount", "绕径强度", 0.85, 0, 1.8, .05, "×"],
    ["linkDepth", "前后深度", 0.3, 0, .45, .05, "%"],
    ["linkParallax", "运动视差", 0.65, 0, 1.5, .05, "×"],
    ["linkAir", "远景淡化", 0.55, 0, 1, .05, "%"],
    ["linkFlightDepth", "整体远近变化", 1, 0, 1.5, .05, "%"],
    ["width", "雪流聚合宽度", 1, .45, 2, .05, "×"],
    ["head", "前端高亮", 1.15, .25, 1.9, .05, "×"],
    ["life", "粒子尾迹寿命", 1.7, .55, 3, .05, "秒"]
  ],
  "外围雪粒": [
    ["count", "外围粒子数量", 1, 0, 1.8, .05, "×"],
    ["spread", "外围扩散范围", 1, .25, 2, .05, "×"],
    ["size", "雪粒大小", 1, .4, 1.9, .05, "×"],
  ],
  "雪块拖尾": [
    ["chunkShare", "外围雪粒替换比例", 0.25, 0, .6, .01, "%"],
    ["chunkLarge", "雪块中的大块比例", 0.2, 0, .5, .01, "%"],
    ["chunkSize", "雪块大小", 1, .5, 1.8, .05, "×"],
    ["chunkBlur", "雪块虚焦强度", 1, 0, 2.5, .05, "×"],
    ["chunkSpread", "雪块扩散范围", 1, .4, 2, .05, "×"]
  ],
  "雪雾": [
    ["frontMist", "前端雪雾", 1, 0, 2.2, .05, "×"],
    ["tailMist", "尾端余雾", 0.85, 0, 2.2, .05, "×"],
    ["fogScale", "雪雾覆盖范围", 1, .45, 1.9, .05, "×"]
  ],
  "伴飞雪花": [
    ["flakes", "雪花片数量", 16, 0, 30, 1, "片"],
    ["linkFlakeSize", "雪花片大小", 0.7, .25, 1.8, .05, "×"],
    ["linkFlakeMin", "雪花片最小尺寸", 6, 4, 18, 1, "px"],
    ["linkFlakeMax", "雪花片最大尺寸", 18, 6, 36, 1, "px"],
    ["large", "大雪花比例", 0.24, 0, .8, .02, ""],
    ["flakeSpread", "雪花分散范围", 1.55, .5, 2.5, .05, "×"],
    ["flakeClarity", "雪花清晰度", 1.25, .5, 2, .05, "×"],
    ["tumble", "翻滚速度", 1, 0, 3, .1, "×"]
  ]
};
const heroGroups={
  "动效时间":[
    ["heroStartTime","动效开始时间",2.68,0,6,.01,"秒"]
  ],
  "播放与上挑流线":[
    ["heroSpeed","播放速度",1,.4,2,.05,"×"],
    ["heroTrailWidth","流线宽度",0.7,.4,1.6,.05,"×"],
    ["heroTrailLife","上挑拖尾寿命",0.75,.4,1.2,.05,"秒"],
    ["heroTrailHead","头部亮度",1.35,.25,1.9,.05,"×"],
    ["heroTrailSpread","外围扩散",0.65,.25,1.5,.05,"×"],
    ["heroTrailMist","雪雾强度",0.9,0,2,.05,"×"],
    ["heroFlightDepth","前后深度",1,0,2,.05,"×"],
    ["heroParallax","运动视差",0.65,0,1.5,.05,"×"],
    ["heroAir","远景淡化",0.55,0,1,.05,"%"]
  ],
  "流线轨迹":[
    ["heroTurnX","转向位置",0.52,.40,.80,.01,"%"],
    ["heroRiseHeight","上挑高度",64,35,82,1,"px"],
    ["heroRiseTime","上移时长",0.35,.25,1.1,.05,"秒"],
    ["heroDepthScale","近远尺寸差",0.25,0,.45,.05,"%"]
  ],
  "空中退场":[
    ["heroFadeTime","渐隐时长",0.2,.15,.30,.05,"秒"],
    ["heroSnowOverlap","雪幕与飘雪重叠",0.14,.04,.30,.01,"秒"]
  ],
  "降雪节奏":[
    ["heroSnowTime","两层飘雪时长",5.45,1,8,.05,"秒"]
  ],
  "两层飘雪":[
    ["heroSnowStartOffset","飘雪出现时间",0,-.50,.80,.01,"秒"],
    ["heroSnowCount","飘雪颗粒数量",960,0,1320,10,"颗"],
    ["heroFarShare","远层细雪占比",0.75,.50,.95,.01,"%"],
    ["heroSnowOpacity","飘雪整体强度",1,0,2,.05,"×"]
  ],
  "流线雪花片":[
    ["heroFlowFlakes","同屏上限",4,0,8,1,"片"],
    ["heroFlowFlakeMin","最小尺寸",0.045,.01,.16,.005,"%"],
    ["heroFlowFlakeMax","最大尺寸",0.115,.01,.18,.005,"%"],
    ["heroFlowFlakeGap","轮廓间距",3,0,12,1,"px"],
    ["heroFlowFlakeStyle","雪片样式",1,0,2,1,"样式"]
  ],
  "前景飘雪片":[
    ["heroNearFlakes","雪片数量",5,0,16,1,"片"],
    ["heroNearFlakeMin","最小尺寸",0.07,.01,.15,.005,"%"],
    ["heroNearFlakeMax","最大尺寸",0.17,.01,.80,.005,"%"],
    ["heroNearFlakeStyle","雪片样式",2,0,2,1,"样式"],
    ["heroNearFlakeBlur","柔焦",0.42,0,2.5,.01,"px"]
  ],
  "后景飘雪片":[
    ["heroFarFlakes","雪片数量",13,0,32,1,"片"],
    ["heroFarFlakeMin","最小尺寸",0.04,.01,.10,.005,"%"],
    ["heroFarFlakeMax","最大尺寸",0.065,.01,.10,.005,"%"],
    ["heroFarFlakeStyle","雪片样式",1,0,2,1,"样式"],
    ["heroFarFlakeBlur","柔焦",0.18,0,2.5,.01,"px"]
  ],
  "飘雪片细节":[
    ["heroFlakeOpacity","雪花强度",1,0,2,.05,"×"],
    ["heroTumble","翻滚速度",1,0,3,.1,"×"]
  ]
};
const definitions=[...Object.values(linkGroups).flat(),...Object.values(heroGroups).flat()];
const byKey=Object.fromEntries(definitions.map(definition=>[definition[0],definition]));
const particleHighlights={share:.60,gain:.30};
const frontSnowBias=1.2;
const defaults = Object.fromEntries(definitions.map(([key, , value]) => [key, value]));
const settings = { ...defaults, _snowDurationRevision: 1, _heroFlowRevision: 2, _heroStyleRevision: 1, _heroFallFlakesRevision: 2, _heroBraidRevision: 1, _linkSequenceRevision: 1, _linkExitAdvanceRevision: 1 };
const layers = { core: true, dust: true, mist: true, flakes: true };
const releasePreset = {"version":1,"sequenceRevision":1,"parameters":{"linkSnowEnabled":1,"linkSnowMaterial":1,"linkSnowYLong":-2.5,"linkSnowLongScale":0.95,"linkSnowYLeft":-0.75,"linkSnowXLeft":0,"linkSnowYMiddle":0.5,"linkSnowXMiddle":0,"linkSnowYRight":-0.5,"linkSnowXRight":0,"linkSnowProfile":0,"linkSnowRelief":1,"linkSnowDensity":1,"linkSnowThickness":0.95,"linkSnowSettle":0.25,"linkSnowExitEnabled":1,"linkSnowExitDelay":0,"linkSnowExitAdvance":0.33,"linkSnowExitDuration":0.5,"offsetY":24,"speed":1,"streamCount":2,"orbitAmount":0.85,"linkDepth":0.15,"linkParallax":0.6,"linkAir":0.85,"linkFlightDepth":1.4,"width":1.55,"head":1.9,"life":1.7,"count":1.3,"spread":1,"size":1.1,"chunkShare":0.41,"chunkLarge":0.4,"chunkSize":1.6,"chunkBlur":1.5,"chunkSpread":1.4,"frontMist":2.05,"tailMist":1.25,"fogScale":1.15,"flakes":19,"linkFlakeSize":1.3,"linkFlakeMin":13,"linkFlakeMax":36,"large":0.34,"flakeSpread":0.95,"flakeClarity":1.2,"tumble":2.5,"heroStartTime":2.45,"heroSpeed":1.3,"heroTrailWidth":1.2,"heroTrailLife":0.75,"heroTrailHead":1.9,"heroTrailSpread":0.65,"heroTrailMist":0.9,"heroFlightDepth":1,"heroParallax":0.65,"heroAir":0.55,"heroTurnX":0.56,"heroRiseHeight":64,"heroRiseTime":0.35,"heroDepthScale":0.35,"heroFadeTime":0.2,"heroSnowOverlap":0.14,"heroSnowTime":3.85,"heroSnowStartOffset":-0.12,"heroSnowCount":1320,"heroFarShare":0.68,"heroSnowOpacity":1.6,"heroFlowFlakes":4,"heroFlowFlakeMin":0.045,"heroFlowFlakeMax":0.115,"heroFlowFlakeGap":3,"heroFlowFlakeStyle":1,"heroNearFlakes":11,"heroNearFlakeMin":0.15,"heroNearFlakeMax":0.39,"heroNearFlakeStyle":2,"heroNearFlakeBlur":0.42,"heroFarFlakes":18,"heroFarFlakeMin":0.06,"heroFarFlakeMax":0.1,"heroFarFlakeStyle":1,"heroFarFlakeBlur":0.18,"heroFlakeOpacity":1,"heroTumble":1},"layers":{"core":true,"dust":true,"mist":true,"flakes":true}};
Object.assign(settings, releasePreset.parameters);
Object.assign(layers, releasePreset.layers);
const flowStyleProfiles={
  link:{
    keys:["streamCount","orbitAmount","width","head","life","frontMist","tailMist"],
    styles:[
      {id:"link-soft",label:"轻柔掠过",values:[2,.30,1.05,1.25,1.20,1,.45]},
      {id:"link-classic",label:"双线交织"},
      {id:"link-rich",label:"多线交织",values:[4,1.30,1.95,1.9,2.10,2.2,1.75]}
    ]
  },
  hero:{
    keys:["heroTurnX","heroRiseHeight","heroTrailWidth","heroTrailHead","heroTrailSpread","heroTrailMist","heroTrailLife"],
    styles:[
      {id:"hero-soft",label:"低空轻扬",values:[.65,45,.70,1.2,.40,.40,.50]},
      {id:"hero-classic",label:"回旋上扬"},
      {id:"hero-rich",label:"上扬拖尾",values:[.46,79,1.55,1.9,1.2,1.55,1.10]}
    ]
  }
};
function flowStyleValues(area,style){
  const keys=flowStyleProfiles[area].keys;
  const baseline=releasePreset?.parameters ?? defaults;
  return Object.fromEntries(keys.map((key,index)=>[key,style.values?.[index] ?? baseline[key]]));
}
let heroLaneRoutes;
function getHeroTiming(){
  // Match path distance per second at 1×, not just the two playback labels.
  // Entry and loop length changes reschedule the handoff without retiming snow.
  const referenceSpeed=heroLaneRoutes ? routes.reduce((sum,route)=>sum+
    route.samples[route.samples.length-1][2]*heroPairScale/
      ((end-route.delay)*linkDuration/sourceDuration),0)/routes.length : 231.391557747;
  const segmentLength=index=>heroLaneRoutes ?
    heroLaneRoutes.reduce((sum,lane)=>sum+lane[index].distance,0)/heroLaneRoutes.length :
    [58.5545904764,335.8193542881][index];
  const orbitStart=segmentLength(0)/referenceSpeed;
  const orbitEnd=orbitStart+segmentLength(1)/referenceSpeed;
  const rise=orbitEnd+settings.heroRiseTime;
  const fadeEnd=rise+settings.heroFadeTime+.19;
  const nearMid=orbitStart+(orbitEnd-orbitStart)*.60;
  const snowAnchor=rise-Math.min(.22,settings.heroRiseTime*.60);
  const curtain=rise-Math.min(.31,settings.heroRiseTime*.78);
  const curtainPeak=snowAnchor+.31;
  const curtainEnd=fadeEnd+.22;
  const autoSnow=Math.max(curtain,snowAnchor+Math.max(.035,.29-settings.heroSnowOverlap)-.13);
  const snow=Math.max(0,autoSnow+settings.heroSnowStartOffset*settings.heroSpeed);
  const fullSnow=Math.max(curtainPeak+.04,fadeEnd-settings.heroSnowOverlap);
  const duration=Math.max(fullSnow,snow)+settings.heroSnowTime;
  return {entry:0,orbitStart,nearMid,orbitEnd,rise,fadeEnd,curtain,curtainPeak,curtainEnd,snow,duration};
}
let heroTiming=getHeroTiming();
function getLinkFrameCount(){
  return Math.ceil((linkDuration-settings.linkSnowExitAdvance)*videoFps/settings.speed-1e-9);
}
function getLinkEndTime(){
  return getLinkFrameCount()/videoFps;
}
function getSnowBankExitTiming(){
  const enabled=Boolean(settings.linkSnowEnabled && settings.linkSnowExitEnabled);
  const end=(getLinkFrameCount()-1)/videoFps;
  const start=enabled ? end-settings.linkSnowExitDuration/settings.speed : end;
  return Object.freeze({enabled,start,end});
}
function getTimelineDuration(){
  return getLinkEndTime()+heroTiming.duration/settings.heroSpeed;
}
function linkMotionTime(time,advance=settings.linkSnowExitAdvance){
  return Math.min(linkDuration,time+advance*smoothstep(2,linkDuration-advance,time));
}
function syncEffectPlacement() {
  // The approved guide stays at the default placement; only rendered content moves.
  return (settings.offsetY-defaults.offsetY)*W/393;
}
function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = randomGenerator(491830);
const bell = () => random() + random() + random() + random() - 2;
// Control points traced in the reference image's 786 × 197 coordinate space.
const whiteGuide = [
  [0,68],[23,93],[49,111],[80,124],[115,131],[146,132],[174,129],
  [202,124],[232,111],[254,94],[275,75],[302,54],[329,41],[357,36],
  [383,39],[410,48],[439,63],[469,83],[497,107],[517,123],[541,130],
  [563,128],[589,118],[615,104],[641,93],[666,87],[691,87],
  [716,90],[742,92],[766,91],[786,87]
];
const redGuide = [
  [40,82],[50,107],[66,130],[84,146],[105,156],[127,161],[149,158],
  [170,149],[189,132],[207,98],[224,71],[245,51],[269,36],[291,30],
  [318,34],[341,45],[365,68],[390,95],[416,115],[441,123],[465,123],
  [491,117],[516,107],[541,97],[566,90],[589,86],[611,89],[634,98],
  [658,106],[684,112],[707,113],[731,110],[750,104]
];
function makeRoute(guide, delay) {
  const scale = (W - 96) / 786;
  const points = guide.map(([x,y]) => [48 + x * scale, H / 2 + (y - 96) * scale]);
  const firstY = points[0][1], lastY = points[points.length-1][1];
  points.unshift([-320,firstY-35],[-50,firstY-26]);
  points.push([W+45,lastY-12],[W+295,lastY-24]);
  const samples = [[...points[0],0]];
  const steps = 12;
  for (let i=0; i<points.length-1; i++) {
    const p0=points[Math.max(0,i-1)], p1=points[i], p2=points[i+1], p3=points[Math.min(i+2,points.length-1)];
    for (let step=1; step<=steps; step++) {
      const t=step/steps;
      const [x,y]=p1.map((b,axis) => {
        const a=p0[axis], c=p2[axis], d=p3[axis];
        return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
      });
      const [lastX,lastY,distance]=samples[samples.length-1];
      samples.push([x,y,distance+Math.hypot(x-lastX,y-lastY)]);
    }
  }
  return {samples,delay};
}
const routes = [makeRoute(whiteGuide,.18),makeRoute(redGuide,.295)];
const end = 4.72;
// Depth follows the approved guide intersections; only the drifting footprint has parallax.
const linkDepthCrossings=[.095,.262,.428,.632,.782];
function linkRouteDepth(route,x){
  const fraction=x/W;
  const following=linkDepthCrossings.findIndex(crossing=>crossing>fraction);
  let depth=1;
  if(following>0){
    const a=linkDepthCrossings[following-1], b=linkDepthCrossings[following];
    depth=Math.cos(Math.PI*(fraction-a)/(b-a))*(following%2===1?1:-1);
  }
  return route===routes[0] ? depth : -depth;
}
function linkCrossingWeight(x){
  const nearest=Math.min(...linkDepthCrossings.map(crossing=>Math.abs(x/W-crossing)));
  const t=Math.max(0,1-nearest/.036);
  return t*t*(3-2*t);
}
// Keep the approved projected curves. A shared depth profile gives the entire
// particle bundle the same near/far scale, rather than enlarging isolated grains.
function linkSpatialProfile(z,x){
  const strength=clamp(settings.linkDepth/.35);
  const depth=z*settings.linkDepth;
  const behind=Math.max(0,-z), crossing=linkCrossingWeight(x);
  const air=1-behind*settings.linkAir*strength*.45;
  return {strength,depth,
    size:1+depth*.45,grainSize:1+depth*.55,
    beam:1+depth*.50,spread:1+depth*.55,
    light:air*(1+depth*.18),
    grainLight:air*(1+depth*.22),
    coreShare:1-behind*crossing*strength*.18,
    mist:(1-crossing*strength*.40)*air
  };
}
function emitter({samples,delay}, born) {
  const progress = Math.min(1,Math.max(0,(born-delay)/(end-delay)));
  const distance = progress*samples[samples.length-1][2];
  let low=0, high=samples.length-1;
  while (high-low>1) {
    const middle=Math.floor((low+high)/2);
    if (samples[middle][2]<distance) low=middle;
    else high=middle;
  }
  const [x0,y0,d0]=samples[low], [x1,y1,d1]=samples[high];
  const t=(distance-d0)/(d1-d0);
  return [x0+(x1-x0)*t,y0+(y1-y0)*t];
}
function makeOrbitParticles(route,count,seed,start=0,finish=1){
  const random=randomGenerator(seed);
  const duration=end-route.delay;
  return Array.from({length:count},(_,i)=>{
    const branchProgress=(i+random())/count;
    const progress=start+(finish-start)*branchProgress;
    const born=route.delay+progress*duration;
    const [x,y]=emitter(route,born);
    const [ax,ay]=emitter(route,born-.018);
    const [bx,by]=emitter(route,born+.018);
    const length=Math.hypot(bx-ax,by-ay)||1;
    return {born,x,y,nx:(ay-by)/length,ny:(bx-ax)/length,progress,branchProgress,linkZ:linkRouteDepth(route,x),
      radius:.65+random()**2*1.35,phase:random()*Math.PI*2,
      scatter:(random()-.5)*12,life:.50+random()*.47,sprite:i%8};
  });
}
const orbitDust=routes.map((route,i)=>makeOrbitParticles(route,175,7603+i*179));
const branchShapes=[
  {route:0,start:.22,end:.70,phase:.08,turns:1.18,amplitude:116,weight:1},
  {route:1,start:.37,end:.84,phase:Math.PI+.6,turns:1.08,amplitude:108,weight:.92},
  {route:0,start:.53,end:.91,phase:Math.PI+.45,turns:.93,amplitude:92,weight:.83},
  {route:1,start:.32,end:.61,phase:.4,turns:.80,amplitude:78,weight:.76}
];
const orbitStreams=branchShapes.map((branch,i)=>({
  ...branch,
  particles:makeOrbitParticles(routes[branch.route],Math.round((branch.end-branch.start)*2400),
    4920+i*193,branch.start,branch.end)
}));
const dotParticles = [];
function grainRadius(roll, dust) {
  if(dust) {
    if(roll<.5) return .45+roll*.9;
    if(roll<.95) return 1.05+(roll-.5)*2.6;
    return 2.3+(roll-.95)*18;
  }
  if(roll<.2) return .55+roll*2;
  if(roll<.85) return 1.4+(roll-.2)*2;
  return 2.8+(roll-.85)*6;
}
for (const route of routes) {
  const {delay} = route;
  for (let i=0; i<10000; i++) {
    const born = delay + random() * (end-delay);
    const [x,y] = emitter(route, born);
    const dust = i >= 2300;
    dotParticles.push({born,x,y,dust,lane:routes.indexOf(route),linkZ:linkRouteDepth(route,x),overlap:dust?0:linkCrossingWeight(x),side:bell(),cross:bell(), vx:bell()*(dust?42:22),vy:bell()*(dust?56:32),
      radius:grainRadius(random(),dust),
      level:.38+random()*.62, choice:random(), lifetime:.60+random()*.40,
      sprite:i%8,phase:i*2.399963229728653});
  }
}
// Independent random sequence keeps all established grains, mist and flakes intact.
const chunkRandom=randomGenerator(806231);
for(const [i,dot] of dotParticles.entries()){
  if(!dot.dust) continue;
  const route=routes[i<10000?0:1];
  const a=emitter(route,dot.born-.018),b=emitter(route,dot.born+.018);
  const distance=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  dot.chunk={rank:chunkRandom(),sample:chunkRandom(),depth:chunkRandom(),size:chunkRandom(),
    tx:(b[0]-a[0])/distance,ty:(b[1]-a[1])/distance,speed:distance/.036};
}
const fogPoints = Array.from({length: 54}, (_, i) => {
  const born = .28 + i/54 * (end-.28);
  const route=routes[i%2], [x,y] = emitter(route, born);
  return {born,route,linkZ:linkRouteDepth(route,x),birthX:x,birthY:y,x:x+bell()*48,y:y+bell()*65, drift:8+random()*20, radius:54+random()*76, variation: .5+random()*.5, tilt:bell()*.35};
});
const snowflakes = Array.from({length:30}, (_,i) => {
  const born = .5+i/30*(end-.5);
  const route=routes[i%2], [x,y] = emitter(route, born);
  return {i:(i*17)%30,born,route,linkZ:linkRouteDepth(route,x),birthX:x,birthY:y,x:x+bell()*38,y:y+bell()*94, phase:random()*6.28, size:8+random()*15,
    large:random(), turn:.5+random()*1.35, vy:bell()*13, vx:30+random()*38, life:1.15+random()*.7};
});
// Two existing flakes become foreground accents; their normal count/layer
// controls still apply, and hero-area flakes use their unchanged placement.
const linkForegroundFlakes=new Set([3,10]);
function sprite(size) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = size;
  return tile;
}
// Solid, uneven snow grains keep a readable edge without a luminous line core.
const grainSprites = Array.from({length:8}, (_,i) => {
  const tile=sprite(32), painter=tile.getContext("2d");
  painter.translate(16,16);
  painter.rotate(i*.73);
  painter.fillStyle=i%3===0?"#d9e3f1":"#eef3fc";
  painter.beginPath();
  for(let v=0;v<7;v++){
    const angle=v*Math.PI*2/7;
    const radius=15*(.78+.22*Math.sin(i*9+v*11)**2);
    const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
    if(v===0) painter.moveTo(x,y); else painter.lineTo(x,y);
  }
  painter.closePath();
  painter.fill();
  painter.fillStyle="rgba(255,255,255,.45)";
  painter.beginPath();
  painter.moveTo(-7,-4);painter.lineTo(2,-10);painter.lineTo(8,-2);painter.lineTo(-2,1);
  painter.closePath();painter.fill();
  return tile;
});
const fogSprite = sprite(128);
{
  const painter = fogSprite.getContext("2d");
  const gradient = painter.createRadialGradient(64,64,2,64,64,64);
  gradient.addColorStop(0,"rgba(238,242,255,.82)");
  gradient.addColorStop(.32,"rgba(228,235,255,.46)");
  gradient.addColorStop(.67,"rgba(220,228,249,.13)");
  gradient.addColorStop(1,"rgba(220,228,249,0)");
  painter.fillStyle=gradient;
  painter.fillRect(0,0,128,128);
}
function crystalModel(detailed) {
  const body=new Path2D(),facets=new Path2D(),tips=[];
  // Five-vertex needles end at a single sharp point. No rounded caps or lobes.
  function branch(ax,ay,bx,by,width,angle) {
    const c=Math.cos(angle),s=Math.sin(angle);
    const turn=(x,y)=>[x*c-y*s,x*s+y*c];
    const dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);
    const nx=-dy/length,ny=dx/length;
    const points=[
      turn(ax+nx*width*.5,ay+ny*width*.5),
      turn(ax+dx*.62+nx*width*.23,ay+dy*.62+ny*width*.23),
      turn(bx,by),
      turn(ax+dx*.62-nx*width*.23,ay+dy*.62-ny*width*.23),
      turn(ax-nx*width*.5,ay-ny*width*.5)
    ];
    body.moveTo(...points[0]);
    for(let i=1;i<points.length;i++) body.lineTo(...points[i]);
    body.closePath();
    if(width>=2){
      const a=turn(ax,ay),b=turn(ax+dx*.92,ay+dy*.92);
      facets.moveTo(...a);facets.lineTo(...b);
    }
  }
  for(let spoke=0;spoke<6;spoke++){
    const angle=spoke*Math.PI/3;
    tips.push([Math.sin(angle)*73,-Math.cos(angle)*73]);
    branch(0,1,0,-73,3.1,angle);
    const tiers=detailed?[[14,16],[24,22],[35,23],[46,19],[56,13],[64,7]]:[[17,17],[30,23],[43,20],[55,13],[64,6]];
    for(const [base,length] of tiers){
      for(const sign of [-1,1]){
        const dx=sign*length*.78,dy=-length*.78;
        branch(0,-base,dx,-base+dy,2.25,angle);
        if(length<10) continue;
        for(const fraction of (detailed?[.35,.64,.83]:[.44,.73])){
          const x=dx*fraction,y=-base+dy*fraction;
          const twig=length*(fraction<.5?.29:fraction<.8?.23:.15);
          branch(x,y,x,y-twig,1.05,angle);
          branch(x,y,x+sign*twig,y,1.05,angle);
        }
      }
    }
  }
  // A small faceted core joins the six straight main branches.
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,b=a+Math.PI/3;
    const x=Math.sin(a)*7,y=-Math.cos(a)*7;
    const xx=Math.sin(b)*7,yy=-Math.cos(b)*7;
    facets.moveTo(x,y);facets.lineTo(xx,yy);
  }
  return {body,facets,tips};
}
const crystalModels=[crystalModel(false),crystalModel(true)];
function boundedCrystalScale(scale,basis,bounds){
  if(!bounds) return scale;
  const points=crystalModels[0].tips.map(([x,y])=>[basis[0]*x+basis[2]*y,basis[1]*x+basis[3]*y]);
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const extent=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))+2;
  const screenScale=bounds.groupScale/bounds.units;
  const displayed=Math.max(.00001,Math.abs(scale)*extent*screenScale);
  const low=Math.min(bounds.min,bounds.max),high=Math.max(bounds.min,bounds.max);
  return scale*Math.max(low,Math.min(high,displayed))/displayed;
}
function drawCrystal(flake,elapsed,size,big,fade,placement,painterOverride,sizeBounds) {
  const painter=placement?.painter ?? painterOverride ?? context;
  const tumble=placement?.tumble ?? settings.tumble;
  const progress=clamp(elapsed/flake.life);
  // A single face-to-edge-to-back tumble accompanies forward transport.
  // The slowly precessing axis has very little rotation around the face normal.
  const axisAngle=flake.phase*1.37+.14*Math.sin(progress*1.4+flake.phase);
  const uz=.035*Math.sin(flake.phase);
  const planar=Math.sqrt(1-uz*uz);
  const ux=Math.cos(axisAngle)*planar,uy=Math.sin(axisAngle)*planar;
  const turnPhase=progress+.045*(Math.sin(progress*Math.PI*2+flake.phase)-Math.sin(flake.phase));
  const theta=placement?.turnAngle ?? (flake.phase*.68+turnPhase*Math.PI*(big?1.04:1.32)*tumble);
  const c=Math.cos(theta),s=Math.sin(theta),m=1-c;
  const u=[c+ux*ux*m,uy*ux*m+uz*s,uz*ux*m-uy*s];
  const v=[ux*uy*m-uz*s,c+uy*uy*m,uz*uy*m+ux*s];
  const normal=[ux*uz*m+uy*s,uy*uz*m-ux*s,c+uz*uz*m];
  const inPlane=placement?.faceAngle ?? (flake.phase+.08*(Math.sin(progress*2+flake.phase)-Math.sin(flake.phase))*tumble);
  const cp=Math.cos(inPlane),sp=Math.sin(inPlane);
  // Depth and perspective evolve over the flight, rather than pulsing in place.
  const depthStart=-155+85*Math.sin(flake.phase*1.7);
  const depthTravel=flake.i%4===0?-85:200+70*Math.sin(flake.phase*.9);
  const foreground=!placement && linkForegroundFlakes.has(flake.i)
    ? clamp(settings.linkDepth/.35) : 0;
  const flyby=Math.sin(Math.PI*progress)**1.3*foreground;
  const depth=depthStart+depthTravel*progress+flyby*95;
  const perspective=700/(700-depth);
  const basis=[u[0]*cp+v[0]*sp,u[1]*cp+v[1]*sp,-u[0]*sp+v[0]*cp,-u[1]*sp+v[1]*cp];
  const bounds=placement?.sizeBounds ?? sizeBounds;
  const scale=boundedCrystalScale(size*perspective/148,basis,bounds);
  const [a,b,cc,d]=basis.map(value=>value*scale);
  const light=normal[0]*.30-normal[1]*.45+normal[2]*.84;
  const brightness=.60+.40*light*light;
  const model=crystalModels[Number(big)];
  let {x,y}=placement ?? {};
  if(!placement){
    const follow=.70+.09*Math.sin(flake.phase);
    const [flightX,flightY]=emitter(flake.route,flake.born+elapsed*follow);
    const flutter=(Math.sin(flake.phase+elapsed*2.2)-Math.sin(flake.phase))*9;
    const spread=settings.flakeSpread;
    const horizontalSpread=1+(spread-1)*.65;
    x=flightX+(flake.x-flake.birthX)*perspective*horizontalSpread+elapsed*flake.vx*.12;
    y=flightY+(flake.y-flake.birthY)*perspective*spread+flutter+elapsed*flake.vy*.25;
    // The foreground pair peels slightly above the stream, away from the CTA.
    y-=flyby*H*.055;
    const layerZ=linkParticleDepth(flake.route,flake.born,elapsed,flake.i,true)*settings.linkDepth;
    const pass=smoothstep(0,.35,elapsed);
    x+=layerZ*W*.020*settings.linkParallax*elapsed*pass;
    y-=layerZ*H*.12*settings.linkParallax*pass;
    fade=Math.min(1,fade*Math.sqrt(settings.flakeClarity));
  }
  const naturalBlur=placement?.softness ?? Math.max(0,(Math.abs(depth)-65)/110)*1.1/settings.flakeClarity;
  const blur=sizeBounds ? Math.min(.6,naturalBlur) : naturalBlur;
  fade*=.78+.22*Math.max(0,1-Math.abs(depth)/320);
  painter.save();
  painter.globalCompositeOperation="source-over";
  painter.translate(x,y);
  if(blur>.12) painter.filter="blur("+blur.toFixed(2)+"px)";
  // Reuse the cached vector paths under an orthographic 3D projection.
  // This replaces thousands of per-frame extruded polygons per snowflake.
  painter.save();
  painter.translate(-normal[0]*scale*.75,-normal[1]*scale*.75);
  painter.transform(a,b,cc,d,0,0);
  painter.globalAlpha=fade*.48;
  painter.fillStyle="#aabbd0";
  painter.fill(model.body);
  painter.restore();
  painter.save();
  painter.transform(a,b,cc,d,0,0);
  painter.globalAlpha=fade*(.64+.20*brightness);
  painter.fillStyle=placement?.foreground ? "#f0f5ff" : "#e2eaf4";
  painter.fill(model.body);
  painter.globalAlpha=fade*(.54+.25*brightness);
  painter.strokeStyle="#f2f7ff";
  painter.lineWidth=placement?.foreground ? 1.45 : .44;
  painter.lineJoin="miter";
  painter.miterLimit=2;
  painter.stroke(model.body);
  painter.globalAlpha=fade*brightness*.58;
  painter.lineWidth=.46;
  painter.strokeStyle="#fff";
  painter.lineCap="butt";
  painter.stroke(model.facets);
  painter.restore();
  // A continuous, subtle edge glint keeps the thin sheet visible edge-on.
  const edgeWeight=Math.exp(-((normal[2]/.10)**2));
  if(edgeWeight>.001){
    let from,to,longest=0;
    const tips=model.tips.map(([x,y])=>[a*x+cc*y,b*x+d*y]);
    for(let i=0;i<tips.length;i++) for(let j=i+1;j<tips.length;j++){
      const distance=(tips[i][0]-tips[j][0])**2+(tips[i][1]-tips[j][1])**2;
      if(distance>longest){longest=distance;from=tips[i];to=tips[j];}
    }
    painter.globalAlpha=fade*edgeWeight*.50;
    painter.strokeStyle="#e7effa";
    painter.lineWidth=Math.max(.5,scale*.9);
    painter.beginPath();painter.moveTo(...from);painter.lineTo(...to);painter.stroke();
  }
  painter.restore();
}
const clamp = value => Math.min(1,Math.max(0,value));
function smoothstep(low,high,value) {
  const t=clamp((value-low)/(high-low));
  return t*t*(3-2*t);
}
// All depths refer only to the transparent effect. No product/background masks.
// A spatial grid softens the rear bundle at an actual, currently visible crossing.
function snowDepthScene(painter,units,strength){
  const items=[],cells=new Map(),cellSize=12*units;
  function key(x,y){return Math.floor(x/cellSize)+","+Math.floor(y/cellSize);}
  return {
    items,
    occluder(point){
      const k=key(point.x,point.y);
      if(!cells.has(k)) cells.set(k,[]);
      cells.get(k).push(point);
    },
    image(image,x,y,rx,ry,alpha,z,lane,core=false,angle=0,mist=false){
      if(alpha>.001 && rx>0 && ry>0) items.push({image,x,y,rx,ry,alpha,z,lane,core,angle,mist});
    },
    crystal(z,draw){items.push({z,draw});},
    coverage(item){
      if(!item.core || strength<=0) return 1;
      const cx=Math.floor(item.x/cellSize),cy=Math.floor(item.y/cellSize);
      let cover=0;
      for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++){
        for(const point of cells.get((cx+dx)+","+(cy+dy))??[]){
          if(point.z<=item.z+.12) continue;
          const radius=point.radius;
          const distance=((point.x-item.x)**2+(point.y-item.y)**2)/(radius*radius);
          if(distance>=1) continue;
          cover=Math.max(cover,(1-distance)**2*point.alpha*clamp((point.z-item.z-.12)*1.6));
        }
      }
      return 1-.66*strength*cover;
    },
    draw(){
      items.sort((a,b)=>a.z-b.z);
      painter.save();
      for(const item of items){
        if(item.draw){
          painter.globalCompositeOperation="source-over";
          painter.globalAlpha=1;
          item.draw();continue;
        }
        painter.globalCompositeOperation=item.mist?"lighter":"source-over";
        painter.globalAlpha=clamp(item.alpha*this.coverage(item));
        if(item.angle){
          painter.save();painter.translate(item.x,item.y);painter.rotate(item.angle);
          painter.drawImage(item.image,-item.rx,-item.ry,item.rx*2,item.ry*2);painter.restore();
        }else painter.drawImage(item.image,item.x-item.rx,item.y-item.ry,item.rx*2,item.ry*2);
      }
      painter.restore();
    }
  };
}
function linkParticleDepth(route,born,age,seed=0,dust=false){
  const follow=dust?.24:.10;
  const [x]=emitter(route,born+age*follow);
  // Fixed layer identity; no frame-to-frame random depth or flickering order.
  const layer=dust?((Math.floor(seed)%3)-1)*.20:0;
  return Math.max(-1,Math.min(1,linkRouteDepth(route,x)+layer));
}
function linkSceneImage(scene,group,image,x,y,rx,ry,alpha,z,core=false,angle=0,mist=false){
  scene.image(image,group.x+(x-group.x)*group.scale,
    group.y+(y-group.y)*group.scale+syncEffectPlacement(),
    rx*group.scale,ry*group.scale,alpha*group.opacity,z,group.lane,core,angle,mist);
}
function linkSceneOccluders(scene,time,groups){
  for(const group of groups){
    const route=routes[group.lane];
    const life=settings.life*1.13;
    for(let age=.015;age<life;age+=.038){
      const born=time-age;
      if(born<route.delay || born>end) continue;
      const [bx,by]=emitter(route,born);
      const z=linkParticleDepth(route,born,age);
      const spatial=linkSpatialProfile(z,bx);
      const [x,y]=linkTailProjection(group,age,bx+age*21,by,spatial.depth);
      scene.occluder({x:group.x+(x-group.x)*group.scale,
        y:group.y+(y-group.y)*group.scale+syncEffectPlacement(),z,
        radius:(3.3+age*1.2)*(W/393)*settings.width*group.scale*spatial.beam,
        alpha:Math.pow(1-age/life,1.1)});
    }
  }
}

function fogPosition(fog,age) {
  const follow=.32+fog.drift*.006;
  const [flowX,flowY]=emitter(fog.route,fog.born+age*follow);
  return [fog.x+flowX-fog.birthX+age*fog.drift*.4,
    fog.y+(flowY-fog.birthY)*.32+age*fog.drift*.12];
}
function drawOrbitParticles(particles,time,finishFade,stream,painter,group,scene){
  for(const dot of particles){
    const age=time-dot.born;
    const life=dot.life*settings.life*(stream?.79:.63);
    if(age<0 || age>=life) continue;
    const progress=age/life;
    const angle=stream ? dot.branchProgress*stream.turns*Math.PI*2+stream.phase+time*.62
      : dot.progress*15.7+time*1.9+dot.phase;
    const orbitZ=Math.cos(angle);
    const z=linkParticleDepth(routes[group.lane],dot.born,age,dot.sprite,true);
    const spatial=linkSpatialProfile(z,dot.x);
    const join=stream ? Math.sin(dot.branchProgress*Math.PI)**1.28 : 1;
    const orbit=stream ? stream.amplitude*join : 82;
    const distance=(orbit*Math.sin(angle)*settings.orbitAmount+dot.scatter*settings.width*(stream?.58:1))*spatial.beam;
    const [x,y,localScale]=linkTailProjection(group,age,dot.x+dot.nx*distance+age*18,dot.y+dot.ny*distance,spatial.depth);
    const radius=dot.radius*settings.size*(stream?2.45:1.26)*(.83+.17*orbitZ)*spatial.grainSize*localScale;
    const glow=stream ? (.49+.31*settings.head)*stream.weight : .38*clamp(settings.orbitAmount);
    const depthGain=(stream?.69+.31*orbitZ:.82+.18*orbitZ)*spatial.grainLight;
    const dissolve=stream?smoothstep(0,.16,dot.branchProgress)*(1-smoothstep(.82,1,dot.branchProgress)):1;
    linkSceneImage(scene,group,grainSprites[dot.sprite],x,y,radius,radius,
      glow*(1-progress)**1.23*depthGain*dissolve*finishFade,z,false);
  }
}
function snowDotLook(dot,age,lifetime,progress,head){
  const young=Math.exp(-age*(dot.dust?3.1:3.7));
  const strength=dot.dust ? (.34+young*frontSnowBias*.64)*(.65+progress*.35) : .40+young*head*.46;
  return {
    alpha:clamp(strength*dot.level*(1-age/lifetime)**1.43)*(dot.dust?.82:.96),
    radius:dot.radius*settings.size*particleScale*(dot.dust ? .82+.25*young : .92+.14*young)
  };
}
let chunkTextureCache=null;
function linkChunkTextures(){
  if(chunkTextureCache?.blur===settings.chunkBlur) return chunkTextureCache.textures;
  const textures=[1,2].map((depth,index)=>heroSnowTextures[depth].map(original=>{
    const tile=sprite(64),painter=tile.getContext("2d");
    painter.filter="blur("+(settings.chunkBlur*(index?5:2))+"px)";
    painter.drawImage(original,0,0);
    return tile;
  }));
  chunkTextureCache={blur:settings.chunkBlur,textures};
  return textures;
}
function drawLinkChunk(dot,age,lifetime,finishFade,placement,sizeGain=1,spreadGain=1){
  const chunk=dot.chunk;
  // A snow block represents a cluster of replaced fine grains. Thin the sample
  // rate so larger footprints cannot fill the trail with opaque white blobs.
  if(chunk.sample>=1/16) return;
  const big=chunk.depth<settings.chunkLarge;
  const progress=age/lifetime;
  const life=big?.82:.94;
  if(progress>=life) return;
  const tail=progress/life;
  const depth=big?1:0;
  const designDiameter=(big?6+chunk.size*4:2+chunk.size*2)*settings.chunkSize;
  const taper=1-.40*smoothstep(.55,1,tail);
  const radius=designDiameter*(W/393)*.5*taper;
  const forward=age*chunk.speed*(big?.34:.23);
  const spread=(18+age*35)*settings.spread*settings.chunkSpread*(big?1.18:1);
  const flutter=(Math.sin(dot.phase+age*1.7)-Math.sin(dot.phase))*age*5;
  const across=(dot.cross*spread+flutter)*spreadGain;
  const {painter,x:originX,y:originY,tx,ty,scale}=placement ??
    {painter:context,x:dot.x,y:dot.y,tx:chunk.tx,ty:chunk.ty,scale:1};
  const unprojectedX=originX+(tx*forward-ty*across+age*dot.vx*.22)*scale;
  const unprojectedY=originY+(ty*forward+tx*across+age*dot.vy*.22)*scale;
  const [sourceX,sourceY,localScale]=placement?.group
    ? linkTailProjection(placement.group,age,unprojectedX,unprojectedY,placement.depth)
    : [unprojectedX,unprojectedY,1];
  const fade=smoothstep(0,.07,tail)*(1-smoothstep(.46,1,tail));
  const alpha=(big?.32:.67)*(.7+.3*dot.level)*fade*finishFade;
  const scaledRadius=radius*scale*sizeGain*localScale;
  if(placement?.scene){
    linkSceneImage(placement.scene,placement.group,linkChunkTextures()[depth][dot.sprite],
      sourceX,sourceY,scaledRadius,scaledRadius,alpha,placement.z);
  }else{
    painter.globalAlpha=alpha;
    painter.drawImage(linkChunkTextures()[depth][dot.sprite],sourceX-scaledRadius,sourceY-scaledRadius,scaledRadius*2,scaledRadius*2);
  }
}
const linkEdgeMask=context.createLinearGradient(0,0,0,H);
const linkEdgeFade=8*(W/393)/H;
linkEdgeMask.addColorStop(0,"rgba(255,255,255,0)");
linkEdgeMask.addColorStop(linkEdgeFade,"#fff");
linkEdgeMask.addColorStop(1-linkEdgeFade,"#fff");
linkEdgeMask.addColorStop(1,"rgba(255,255,255,0)");
function flowGroupAppearance(progress){
  const approaching=smoothstep(.16,.38,progress);
  const receding=smoothstep(.39,.56,progress);
  const returning=smoothstep(.57,.84,progress);
  // Keep the approved near/far rhythm, with restrained zoom when local depth is on.
  const gain=settings.linkFlightDepth*(1-.72*clamp(settings.linkDepth/.30));
  const scale=1+(.50*approaching-.75*receding+.40*returning)*gain;
  const opacity=1+(-.17+.17*approaching-.31*receding+.18*returning)*gain;
  return {scale,opacity:clamp(opacity)};
}
function linkGroupProfile(time,lane){
  const route=routes[lane];
  const progress=clamp(time/end);
  const [x,y]=emitter(route,Math.min(time,end));
  const depth=settings.linkDepth*linkRouteDepth(route,x);
  const appearance=flowGroupAppearance(progress);
  const flowOpacity=clamp(appearance.opacity*(1+depth*.60));
  return {...appearance,x,y,progress,lane,depth,flowOpacity};
}
function linkTailProjection(group,age,x,y,depth=0){
  const lag=Math.min(age*.45,.46)/end;
  const perspective=1+depth*.28*settings.linkParallax;
  const lagScale=flowGroupAppearance(group.progress-lag).scale/group.scale;
  const scale=lagScale*perspective;
  const envelope=smoothstep(0,.38,age);
  const parallax=depth*H*.12*settings.linkParallax*envelope;
  const travel=depth*W*.020*settings.linkParallax*age*envelope;
  // A near particle drifts farther forward, rather than being pulled backward
  // by a footprint scale about the moving head. Size and drift share one Z.
  return [group.x+(x-group.x)*lagScale+travel,group.y+(y-group.y)*lagScale-parallax,scale];
}
/* PNG snowbank compositor: source preparation is cached outside animation. */
const snowbankModule = {};
(function (root) {
  'use strict';

  const WIDTH = 393, HEIGHT = 40, BASELINE = 22;
  const placements = [[{"asset":0,"x":15,"y":13,"width":363,"height":16.20872274143302}],[{"asset":1,"x":15,"y":13.5,"width":72.44999999999999,"height":9.45},{"asset":3,"x":128.425,"y":13.5,"width":100.44999999999999,"height":8.049999999999999},{"asset":2,"x":269.85,"y":13.5,"width":108.14999999999999,"height":9.1}]];

  function canvas(width, height) {
    const item = document.createElement('canvas');
    item.width = width; item.height = height;
    return item;
  }

  function sourceCanvas(image) {
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    if (!width || !height) throw Error('PNG尚未完成解码');
    const scratch = canvas(width, height), c = scratch.getContext('2d', { willReadFrequently: true });
    c.drawImage(image, 0, 0);
    const pixels = c.getImageData(0, 0, width, height).data;
    let left = width, top = height, right = -1, bottom = -1, transparent = false;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const alpha = pixels[(y * width + x) * 4 + 3];
      if (alpha < 250) transparent = true;
      if (alpha < 8) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
    if (right < left) throw Error('PNG没有可见像素');
    if (!transparent) throw Error('PNG缺少透明通道，请提供透明背景原文件');
    // Alpha scan validates the source only; keep its complete original canvas.
    return { x: 0, y: 0, width, height };
  }

  function surface(texture, scale) {
    const { width, height } = texture;
    const bytes = texture.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
    return Array.from({ length: WIDTH + 1 }, (_, x) => {
      let first = HEIGHT;
      // Include adjacent subpixels so narrow antialiased edges are not missed.
      const start = Math.max(0, Math.floor(x * scale) - 1);
      const finish = Math.min(width - 1, Math.ceil(x * scale) + 1);
      for (let px = start; px <= finish; px++) for (let y = 0; y < height; y++) {
        if (bytes[(y * width + px) * 4 + 3] < 12) continue;
        first = Math.min(first, y / scale); break;
      }
      return Math.max(0, BASELINE - first);
    });
  }

  function prepare(images, options = {}) {
    if (images.length !== 4) throw Error('需要4张原始PNG');
    const scale = options.scale || 2;
    if (!Number.isFinite(scale) || scale < 1 || scale > 4) throw Error('无效的合成精度');
    const layout = options.placements || placements;
    const bounds = images.map(sourceCanvas);
    const combined = canvas(WIDTH * scale, HEIGHT * scale);
    const combinedContext = combined.getContext('2d');
    const layers = layout.map((pieces, index) => {
      const texture = canvas(WIDTH * scale, HEIGHT * scale), c = texture.getContext('2d');
      c.scale(scale, scale);
      for (const piece of pieces) {
        const b = bounds[piece.asset];
        if (!b || piece.width <= 0 || piece.height <= 0) throw Error('无效的PNG拼接位置');
        c.drawImage(images[piece.asset], b.x, b.y, b.width, b.height,
          piece.x, piece.y, piece.width, piece.height);
      }
      combinedContext.drawImage(texture, 0, 0);
      return { texture, heights: surface(texture, scale), delay: index * .06 };
    });
    const mask = canvas(WIDTH * scale, HEIGHT * scale), maskContext = mask.getContext('2d');
    const frame = canvas(WIDTH * scale, HEIGHT * scale), frameContext = frame.getContext('2d');
    return { combined, layers, heights: surface(combined, scale), bounds,
      scale, mask, maskContext, frame, frameContext, growthAmounts: new Float64Array(132) };
  }

  // Production uses precomposed layers from the four original PNGs. Their alpha
  // silhouettes are sampled at build time, so playback never reads pixels.
  function fromLayers(images, manifest) {
    if (images.length !== manifest.layers.length + 1) throw Error('分层PNG不完整');
    const scale = manifest.scale;
    const textures = images.map(image => {
      const texture = canvas(WIDTH * scale, HEIGHT * scale);
      texture.getContext('2d').drawImage(image, 0, 0);
      return texture;
    });
    const mask = canvas(WIDTH * scale, HEIGHT * scale), frame = canvas(WIDTH * scale, HEIGHT * scale);
    const rawLayers = manifest.layers.map((layer, i) => ({ texture: textures[i], heights: layer.heights,
      surfaceY: layer.surfaceY, role: layer.role, delay: layer.delay }));
    const shiftedLayers = rawLayers.map(layer => ({ ...layer, texture: canvas(WIDTH * scale, HEIGHT * scale) }));
    const rawCombined = textures[textures.length - 1];
    const longPiece = manifest.layout[0][0];
    const longAnchor = { x: WIDTH / 2, y: longPiece[2] + longPiece[4] };
    return { longAnchor, combined: rawCombined, rawCombined, rawHeights: manifest.heights, scale, heights: manifest.heights,
      layers: rawLayers, rawLayers, shiftedLayers, shiftedCombined: canvas(WIDTH * scale, HEIGHT * scale), offsetKey: null,
      geometry: { key: 'png-zero', heights: manifest.heights, footHeight: 0 },
      mask, maskContext: mask.getContext('2d'), frame, frameContext: frame.getContext('2d'),
      growthAmounts: new Float64Array(132),
      stats: { frames: 0, totalMs: 0, maxMs: 0, positionBuilds: 0 } };
  }

  // Each source keeps its own cached plane. Rebuild only when a position slider
  // changes; a fixed host clip still puts every plane behind the white card.
  function applyOffsets(prepared, offsets, horizontal = {}, longScale = 1) {
    const values = prepared.rawLayers.map(layer => Number(offsets[layer.role] || 0));
    const xValues = prepared.rawLayers.map(layer => layer.role === 'long' ? 0 : Number(horizontal[layer.role] || 0));
    const key = values.concat(xValues, longScale).join(':');
    if (key === prepared.offsetKey) return prepared;
    if (values.some(v => !Number.isFinite(v) || Math.abs(v) > 8)) throw Error('素材位移超出范围');
    if (xValues.some(v => !Number.isFinite(v) || Math.abs(v) > 15)) throw Error('素材左右位移超出范围');
    if (!Number.isFinite(longScale) || longScale < .5 || longScale > 1.25) throw Error('长积雪缩放超出范围');
    prepared.offsetKey = key; prepared.stats.positionBuilds++;
    if (longScale === 1 && values.concat(xValues).every(v => v === 0)) {
      prepared.layers = prepared.rawLayers; prepared.combined = prepared.rawCombined;
      prepared.heights = prepared.rawHeights;
    } else {
      const out = prepared.shiftedCombined.getContext('2d');
      out.clearRect(0, 0, prepared.shiftedCombined.width, prepared.shiftedCombined.height);
      prepared.rawLayers.forEach((raw, i) => {
        const layer = prepared.shiftedLayers[i], dy = values[i], dx = xValues[i], c = layer.texture.getContext('2d');
        const zoom = raw.role === 'long' ? longScale : 1;
        const tx = dx + (1 - zoom) * prepared.longAnchor.x;
        const ty = dy + (1 - zoom) * prepared.longAnchor.y;
        c.clearRect(0, 0, layer.texture.width, layer.texture.height);
        c.drawImage(raw.texture, tx * prepared.scale, ty * prepared.scale, raw.texture.width * zoom, raw.texture.height * zoom);
        layer.heights = Array.from({ length: WIDTH + 1 }, (_, x) => {
          const sourceX = (x - tx) / zoom;
          if (sourceX < 0 || sourceX > WIDTH) return 0;
          const lo = Math.floor(sourceX), hi = Math.ceil(sourceX), fraction = sourceX - lo;
          const y = raw.surfaceY[lo] * (1 - fraction) + raw.surfaceY[hi] * fraction;
          return y < HEIGHT ? Math.max(0, BASELINE - (y * zoom + ty)) : 0;
        });
        out.drawImage(layer.texture, 0, 0);
      });
      prepared.layers = prepared.shiftedLayers; prepared.combined = prepared.shiftedCombined;
      prepared.heights = Array.from({ length: WIDTH + 1 }, (_, x) => Math.max(...prepared.layers.map(layer => layer.heights[x])));
    }
    prepared.geometry = { key: 'png-position:' + key, heights: prepared.heights, footHeight: 0 };
    return prepared;
  }

  // A finished run is copied without resampling or fading its original edge.
  function drawSettledRun(out, texture, start, end) {
    if (end <= start) return;
    out.globalAlpha = 1;
    out.drawImage(texture, start, 0, end - start, texture.height,
      start, 0, end - start, texture.height);
  }

  // Keep the host's exact arrival/settling progress. Instead of revealing the
  // middle of a fixed PNG with a hard polygon, lift its original surface from
  // beneath the card. One raster-column strip retains native vertical texture;
  // interpolation between the same 3px timing samples makes motion continuous.
  function drawGrowing(prepared, amountAt, complete = false, offset = 0) {
    if (complete) return prepared.combined;
    const started = typeof performance === 'object' ? performance.now() : 0;
    const { frame, frameContext: out, scale, growthAmounts: amounts } = prepared;
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.globalCompositeOperation = 'source-over';out.globalAlpha = 1;
    out.clearRect(0, 0, frame.width, frame.height);
    let drawCount = 0;
    for (const layer of prepared.layers) {
      let minimum = 1, maximum = 0;
      for (let i = 0; i < amounts.length; i++) {
        const amount = Math.max(0, Math.min(1, amountAt(i * 3, layer.delay)));
        amounts[i] = amount; minimum = Math.min(minimum, amount); maximum = Math.max(maximum, amount);
      }
      if (maximum === 0) continue;
      if (minimum === 1) {
        out.globalAlpha = 1;out.drawImage(layer.texture, 0, 0);drawCount++;continue;
      }
      let settledStart = -1;
      for (let px = 0; px < frame.width; px++) {
        const x = (px + .5) / scale, timingX = x / 3, timingLo = Math.floor(timingX), timingF = timingX - timingLo;
        const amount = amounts[timingLo] * (1 - timingF) + amounts[timingLo + 1] * timingF;
        if (amount === 1) {
          if (settledStart < 0) settledStart = px;
          continue;
        }
        if (settledStart >= 0) {
          drawSettledRun(out, layer.texture, settledStart, px);drawCount++;settledStart = -1;
        }
        if (amount <= 0) continue;
        const lo = Math.floor(x), fraction = x - lo;
        const height = Math.max(0, layer.heights[lo] * (1 - fraction) + layer.heights[lo + 1] * fraction - offset);
        if (height <= 0) continue;
        const displacement = height * (1 - amount);
        // Feather only the first .65px of new snow. Converge to original alpha
        // at amount=1, including the low tips; never blur the whole snowbank.
        const feather = Math.max(0, Math.min(1, height * amount / .65));
        const smooth = feather * feather * (3 - 2 * feather);
        out.globalAlpha = 1 - (1 - amount) * (1 - smooth);
        out.drawImage(layer.texture, px, 0, 1, layer.texture.height,
          px, displacement * scale, 1, layer.texture.height);drawCount++;
      }
      if (settledStart >= 0) {drawSettledRun(out, layer.texture, settledStart, frame.width);drawCount++;}
    }
    out.globalAlpha = 1;
    if (prepared.stats && started) {
      const ms = performance.now() - started;
      prepared.stats.frames++; prepared.stats.totalMs += ms;
      prepared.stats.maxMs = Math.max(prepared.stats.maxMs, ms);
      prepared.stats.lastLiftDraws = drawCount;
      prepared.stats.maxLiftDraws = Math.max(prepared.stats.maxLiftDraws || 0, drawCount);
    }
    return frame;
  }

  root.SnowbankPNG = Object.freeze({ prepare, fromLayers, applyOffsets, drawGrowing, placements });
})(snowbankModule);
const { SnowbankPNG } = snowbankModule;


const snowBankPngData={"alphaBoundsDiagnostic":[[0,0,962,43],[0,0,202,27],[0,1,309,25],[11,1,253,22]],"defaultOffsets":{"left":-1,"long":0,"middle":0,"right":0},"footHeight":0,"height":40,"heights":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3.5,4,4.5,5,5,5.5,5.5,6,6,6,6,6.5,6.5,6.5,7,7.5,7.5,7.5,8,8,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8,8,7.5,7.5,7,7,7,7,7,7,7,7,7,7,7,7,7.5,7.5,7.5,7.5,8,8,8.5,9,9,9,9,9,9,9,9,9,9,8.5,8.5,8.5,8.5,8.5,8,8,8,8,7.5,7,6.5,6,5.5,5,5,4.5,4,4,4,3.5,3.5,3.5,3,3,3,3,3,3,3,3,3,3,3,3,3,3,2.5,2.5,2.5,2.5,2.5,2,2,2,2,2,2,2,2,2,2.5,2.5,2.5,2.5,2.5,2.5,3,3,3.5,4,4,4.5,4.5,5,5,5.5,5.5,6,6,6.5,6.5,7,7,7,7,7.5,7.5,7.5,7.5,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,7.5,7.5,7.5,7.5,7,7,7,7,6.5,6.5,6.5,6,6,5.5,5.5,5.5,5,5,4.5,4.5,4,4,3.5,3.5,3.5,4,4,4,4,4,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4,4,4,4,4,4,3.5,3.5,3.5,3.5,3.5,3,3,3,3,2.5,2.5,2.5,2.5,2.5,2.5,2,2,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,3,3,3,3,3,3,3.5,3.5,3.5,3.5,3.5,4.5,5,5.5,6,6.5,6.5,6.5,7,7,7,7,7,7,7,7,7,7,6.5,6.5,6.5,6.5,6.5,6,6,6,5.5,5.5,5.5,5.5,5,5,5,4.5,4.5,4.5,5,5,5,5,5.5,5.5,5.5,5.5,6,6,6,6,6,6.5,6.5,6.5,6.5,6.5,6.5,7,7,7,7,7,7,7,6.5,6.5,6.5,6.5,6.5,6.5,6,6,6,5.5,5.5,5.5,5.5,5.5,5.5,6,6,6.5,6.5,6.5,7,7,7.5,7.5,7.5,8,8,8,8,8,8.5,8.5,8.5,8,8,8,8,7.5,7,6.5,6.5,5.5,5,4,2.5,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"horizontalClip":false,"inset":15,"layers":[{"delay":0,"file":"layer-0.png","heights":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3.5,4,4.5,5,5,5.5,5.5,6,6,6,6,6.5,6.5,6.5,6.5,6.5,6.5,6.5,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7.5,7.5,7.5,7.5,8,8,8.5,9,9,9,9,9,9,9,9,9,9,8.5,8.5,8.5,8.5,8.5,8,8,8,8,7.5,7,6.5,6,5.5,5,5,4.5,4,4,4,3.5,3.5,3.5,3,3,3,3,3,3,3,3,3,3,3,3,3,3,2.5,2.5,2.5,2.5,2.5,2,2,2,2,2,2,2,2,2,2.5,2.5,2.5,2.5,2.5,2.5,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3.5,3.5,3.5,3.5,3.5,3.5,4,4,4,4,4,4,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4,4,4,4,4,4,3.5,3.5,3.5,3.5,3.5,3.5,3,3,3,3,3,3,3,3,3,3,3,3.5,3.5,3.5,3.5,3.5,3.5,4,4,4,4,4,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4.5,4,4,4,4,4,4,3.5,3.5,3.5,3.5,3.5,3,3,3,3,2.5,2.5,2.5,2.5,2.5,2.5,2,2,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,3,3,3,3,3,3,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,4,4,4,4,4,4,4.5,4.5,4.5,4.5,5,5,5,5,5.5,5.5,5.5,5.5,6,6,6,6,6,6.5,6.5,6.5,6.5,6.5,6.5,7,7,7,7,7,7,7,6.5,6.5,6.5,6.5,6.5,6.5,6,6,6,5.5,5.5,5.5,5,5,4.5,4.5,4,4,4,4,3.5,3.5,3.5,3,3,3,2.5,2.5,2.5,2,2,2,1.5,1.5,1,1,1,0.5,0.5,0.5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"role":"long","surfaceY":[40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,18.5,18,17.5,17,17,16.5,16.5,16,16,16,16,15.5,15.5,15.5,15.5,15.5,15.5,15.5,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,14.5,14.5,14.5,14.5,14,14,13.5,13,13,13,13,13,13,13,13,13,13,13.5,13.5,13.5,13.5,13.5,14,14,14,14,14.5,15,15.5,16,16.5,17,17,17.5,18,18,18,18.5,18.5,18.5,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19.5,19.5,19.5,19.5,19.5,20,20,20,20,20,20,20,20,20,19.5,19.5,19.5,19.5,19.5,19.5,19,19,19,19,19,19,19,19,19,19,19,19,19,19,18.5,18.5,18.5,18.5,18.5,18.5,18,18,18,18,18,18,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,18,18,18,18,18,18,18.5,18.5,18.5,18.5,18.5,18.5,19,19,19,19,19,19,19,19,19,19,19,18.5,18.5,18.5,18.5,18.5,18.5,18,18,18,18,18,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,17.5,18,18,18,18,18,18,18.5,18.5,18.5,18.5,18.5,19,19,19,19,19.5,19.5,19.5,19.5,19.5,19.5,20,20,19.5,19.5,19.5,19.5,19.5,19.5,19.5,19.5,19.5,19,19,19,19,19,19,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18,18,18,18,18,18,17.5,17.5,17.5,17.5,17,17,17,17,16.5,16.5,16.5,16.5,16,16,16,16,16,15.5,15.5,15.5,15.5,15.5,15.5,15,15,15,15,15,15,15,15.5,15.5,15.5,15.5,15.5,15.5,16,16,16,16.5,16.5,16.5,17,17,17.5,17.5,18,18,18,18,18.5,18.5,18.5,19,19,19,19.5,19.5,19.5,20,20,20,20.5,20.5,21,21,21,21.5,21.5,21.5,22,22,22.5,22.5,22.5,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40]},{"delay":0.06,"file":"layer-1.png","heights":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1.5,2,2.5,3,4,4,4.5,5,5.5,6,6.5,6.5,7,7.5,7.5,7.5,8,8,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8.5,8,8,7.5,7.5,7,7,6.5,6.5,6,5.5,5.5,5,5,4.5,4,3.5,3.5,3,3,2.5,2,2,1.5,1.5,1,1,0.5,0.5,0.5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"role":"left","surfaceY":[40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,22,21,20.5,20,19.5,19,18,18,17.5,17,16.5,16,15.5,15.5,15,14.5,14.5,14.5,14,14,13.5,13.5,13.5,13.5,13.5,13.5,13.5,13.5,13.5,13.5,13.5,13.5,13.5,13.5,14,14,14.5,14.5,15,15,15.5,15.5,16,16.5,16.5,17,17,17.5,18,18.5,18.5,19,19,19.5,20,20,20.5,20.5,21,21,21.5,21.5,21.5,22,22,22,22,22.5,22.5,22.5,22.5,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40]},{"delay":0.06,"file":"layer-2.png","heights":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1.5,1.5,2,2.5,2.5,3,3,3.5,4,4,4.5,4.5,5,5,5.5,5.5,6,6,6.5,6.5,7,7,7,7,7.5,7.5,7.5,7.5,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,7.5,7.5,7.5,7.5,7,7,7,7,6.5,6.5,6.5,6,6,5.5,5.5,5.5,5,5,4.5,4.5,4,4,3.5,3.5,3,3,2.5,2.5,2.5,2,2,2,1.5,1.5,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"role":"middle","surfaceY":[40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,21,21,20.5,20.5,20,19.5,19.5,19,19,18.5,18,18,17.5,17.5,17,17,16.5,16.5,16,16,15.5,15.5,15,15,15,15,14.5,14.5,14.5,14.5,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14.5,14.5,14.5,14.5,15,15,15,15,15.5,15.5,15.5,16,16,16.5,16.5,16.5,17,17,17.5,17.5,18,18,18.5,18.5,19,19,19.5,19.5,19.5,20,20,20,20.5,20.5,21,21,21,21,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40]},{"delay":0.06,"file":"layer-3.png","heights":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.5,2,3.5,4.5,5,5.5,6,6.5,6.5,6.5,7,7,7,7,7,7,7,7,7,7,6.5,6.5,6.5,6.5,6.5,6,6,6,5.5,5.5,5.5,5.5,5,5,5,4.5,4.5,4.5,4.5,4,4,4,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,4,4,4,4,4.5,4.5,4.5,4.5,5,5,5,5.5,5.5,5.5,6,6,6.5,6.5,6.5,7,7,7.5,7.5,7.5,8,8,8,8,8,8.5,8.5,8.5,8,8,8,8,7.5,7,6.5,6.5,5.5,5,4,2.5,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"role":"right","surfaceY":[40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,21.5,20,18.5,17.5,17,16.5,16,15.5,15.5,15.5,15,15,15,15,15,15,15,15,15,15,15.5,15.5,15.5,15.5,15.5,16,16,16,16.5,16.5,16.5,16.5,17,17,17,17.5,17.5,17.5,17.5,18,18,18,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18.5,18,18,18,18,17.5,17.5,17.5,17.5,17,17,17,16.5,16.5,16.5,16,16,15.5,15.5,15.5,15,15,14.5,14.5,14.5,14,14,14,14,14,13.5,13.5,13.5,14,14,14,14,14.5,15,15.5,15.5,16.5,17,18,19.5,21,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40]}],"layout":[[[0,15,13,363,16.20872274143302]],[[1,15,13.5,72.44999999999999,9.45],[3,128.425,13.5,100.44999999999999,8.049999999999999],[2,269.85,13.5,108.14999999999999,9.1]]],"longHeight":16.20872274143302,"right":378,"scale":2,"smallGap":40.97500000000002,"smallOrder":["02","04","03"],"smallScale":0.35,"smallTop":13.5,"sourceBounds":[[0,0,963,43,963,43],[0,0,207,27,207,27],[0,0,309,26,309,26],[0,0,287,23,287,23]],"sourceCropping":false,"whiteCardY":22,"width":393,"images":["data:image/png;base64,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","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAxIAAABQCAYAAACNvEMxAAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAADEqADAAQAAAABAAAAUAAAAABx1EYkAAAPMklEQVR4Ae3dz48kZR3H8eepHz2zzmh2SVDUZQVjMIAh6sZEvRhjVDQaEo03wsHEGDlw03j05MF/xEQvclIPKhAgxmyEYICFQZYIiLjsT2amp7ur6vHzfZ56qntmB1myMDPLvGu3u5566qnqqldfns88VV3OMSGAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIvI2Af5v1h3b1f0NYvdG5D00mk9WyLE+EoritmTW3lkV5c+fCh13nT3jvloMLR4uiWOm6LloVqgwhjEPnLrnCnQ/OXSy9f0Xrz/m6XPNN+JcblU+PnHtTG2w+457ZuNPfOT200Jw4AggggAACCCCAwHUpQJDQ16aOfzGdTm8PZXlL23SfKOvy013TfVKR4A4X3ImyrqugoBCUCtTa2vfluLTrF+9dolWucE5v8Z/KCh2uaRqlDv+y8woVLpwJwT9dOv9823b/PnKkft57f3HXnVKJAAIIIIAAAggggMABETiUQUJBYFXB4bgvyy+3nfuqD+GO4PzHVH/jkaWqtO/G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","data:image/png;base64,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","data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAxIAAABQCAYAAACNvEMxAAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAADEqADAAQAAAABAAAAUAAAAABx1EYkAAAVkElEQVR4Ae3dS4wdV17H8XrdR1+33e1nnDEkxrJmgBkigWGyHGlYAMOCkZhsRmxGrFkhIWXLcrYIAZthOzPZskGwYMMyEhLssCbOy8nYsbvd3e6+j3rw+5/Hrbq3rztD4vh20t9Sbtepc06dqvu5Fel/6pwqJwkLAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggMCnCKSfUk4xAggggAACCCCAAAIIPEOgaRqLpwt9socPH/auXr3ahKqWX+kzTdPU1l+5hY7EV+4n5QshgAACCCCAAAIIfB4BdQ5y7Z/p49b7STIaTKcvZVl2qa7Ty3VdbzVFfjmv60tpnl1s6ua8aveaJrnQCa5T9SimSZM8TJLmoNcrHlSz6pdHs8nHw2L03t7eJ+9euXJlpmOU6miUn+d817Vv57uu6xQ4LgIIIIAAAggg8P8TCHeBbaduLDNPv/XWW8kbb7wR7wxbvXlaQds8bQUsZ1tA15J1GFyn4fHjx4N+vz/INze/ns5m3yjS/FtVUt+q6+RGlqSXmrS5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lTbU96lwyvO22p8y7uH3jxUs131cryDmtu0fa6+tMj8Hn6VW3CHCHu2BO3uc/qRmk7nHZaxTlam3bb+vnlpRWj+inlLXG60SvfK2r2dTfri3t/fTCxcuPFrHt6IjsQ51jokAAggggMAZEtAbgbY2hud+Tw/ufrucakqThiDsNa/2L1Xr1Z7hGYn2LnUblJ5GJAtUXaS6eHIrsiyU9YtSbsPW1nloS1y52zd0KkI73RoWRPrt9iC+U9FuxyPN1/N95jluSpDfiq0f3/94jvZYmdlpt5uc1/WJuBnXrqo24nZcr2xCmQvlthGHq5bLug249MKex0pPf4YeYXdDM3pWRc+luH9dz3raSrh/X09P2E8nZZIX6bfrevCH+j4/X8d3oiOxDnWOiQACCCCAwBkSKLPsRl5V31cHYWgdCFssRvIpC4kVNLlc/XEBsIKnuB0TVsHScW3lMR3X3TxL29It8zmLfz+tfLmNk+rHMq07yc7x9AXc94lfqi2y+m6ZJ2zLb7ib9OpNdIscRWwmFHTL7TixOLbjD9D9u7BHKHAtK93u3d3jWHrhOL7U79m27VtsO4rdNqyWr9821OatOPPO0Is7gu0WD+Ub6jbfpruNtrnHU916Md1dxz3sWDE/5p207taN6biO+9l2WNyoVtjWm690LNtoK9g/2VGpkqYKFsUg+Z4K19KRaM8onjlrBBBAAAEEEEDgOQrcv39/NLp06eWkyrZns5neS6p3k9oflwp/3fZzPOhXrSl7f9LSsiJrqcZ6Nk/8KU8sXM/5flmOqn/g2i09vaU3/Of+1eskr3e2h8NffFm+B+eJAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIAAAggggAACCCCAAAIIIIDA5xf4P1yXsaINjjf2AAAAAElFTkSuQmCC","data:image/png;base64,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"],"sources":[{"name":"积雪01.png","sha256":"464878f11f9209c8b4fbd75876945e6b5a6ec6bed013bc27d59d59b132bc9f12"},{"name":"积雪02.png","sha256":"175ebb265c29ab27604f11adaf4861a18543cc8d024707e9b02c37a9bafc3368"},{"name":"积雪03.png","sha256":"fc65a8202f1cc49774cc51a97e320334d61480a64c9a44a4b48e409dc072f1d6"},{"name":"积雪04.png","sha256":"50b38de5b10dc2182c803cec8660ef18d7808e96cdd2ce2d58bb89244154b90b"}]};
let snowBankPngPrepared=null,snowBankPngFailed=false;
function configureSnowBankPosition(){
  return SnowbankPNG.applyOffsets(snowBankPngPrepared,{long:settings.linkSnowYLong,left:settings.linkSnowYLeft,
    middle:settings.linkSnowYMiddle,right:settings.linkSnowYRight},
    {left:settings.linkSnowXLeft,middle:settings.linkSnowXMiddle,right:settings.linkSnowXRight},settings.linkSnowLongScale);
}
const snowBankPngGeometry={key:"png-aligned",heights:snowBankPngData.heights,footHeight:0};
canvas.setAttribute("data-snowbank-assets","loading");
const snowBankPngReady=Promise.all(snowBankPngData.images.map(src=>new Promise((resolve,reject)=>{
  const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error("PNG分层素材解码失败"));image.src=src;
}))).then(images=>{
  snowBankPngPrepared=SnowbankPNG.fromLayers(images,snowBankPngData);
  configureSnowBankPosition();
  canvas.setAttribute("data-snowbank-assets","ready");
  return true;
}).catch(()=>{
  snowBankPngFailed=true;canvas.setAttribute("data-snowbank-assets","error");
  return false;
});
async function requireSnowBankPng(snapshot){
  if(snapshot.parameters.linkSnowMaterial && !await snowBankPngReady) throw new Error("PNG素材尚未就绪，请刷新后重试或切换矢量轮廓");
}

// Approved snowbank, rendered from the same vector paths as the standalone proof.
const snowBankData={"sha256":"0b815b1d7fac28c2fda13006dc3a0c58386dbae77efe521146fd677eb5cd04b8","outline":"M 15 22 C 15.9237 21.967 16.8473 21.7381 17.771 21.4319 C 19.0022 20.8836 20.2344 20.2635 21.4656 19.6845 C 23.0054 19.0908 24.5442 18.9386 26.084 18.92 C 27.0076 18.92 27.9313 17.4872 28.855 17.05 C 31.0099 16.0303 33.1657 15.3703 35.3206 14.85 C 37.4755 14.3297 39.6314 13.7984 41.7863 13.64 C 43.326 13.5267 44.8648 13.42 46.4046 13.42 C 48.2519 13.42 50.0992 13.53 51.9466 13.53 C 53.7939 13.53 55.6412 13.365 57.4885 13.365 C 59.0283 13.365 60.5671 13.6318 62.1069 13.75 C 63.6466 13.8682 65.1854 13.9106 66.7252 14.08 C 68.2649 14.2494 69.8038 15.1008 71.3435 15.18 C 74.1145 15.323 76.8855 15.4 79.6565 15.4 C 82.1199 15.4 84.5824 15.3648 87.0458 15.345 C 89.2007 15.3279 91.3565 15.3263 93.5115 15.29 C 95.3588 15.2592 97.2061 14.1031 99.0534 14.025 C 101.5168 13.9205 103.9793 13.86 106.4427 13.86 C 108.5977 13.86 110.7535 13.9172 112.9084 14.025 C 114.4481 14.102 115.987 15.3236 117.5267 15.675 C 120.2977 16.3075 123.0687 16.9626 125.8397 16.995 C 128.9183 17.0307 131.9978 17.0131 135.0763 17.05 C 137.5397 17.0791 140.0022 18.26 142.4656 18.26 C 144.6206 18.26 146.7764 17.5895 148.9313 17.16 C 150.7786 16.7915 152.626 16.1606 154.4733 15.84 C 157.2443 15.3593 160.0153 14.74 162.7863 14.74 C 166.4809 14.74 170.1756 14.85 173.8702 14.85 C 176.9488 14.85 180.0283 14.685 183.1069 14.685 C 187.1091 14.685 191.1123 14.7213 195.1145 14.795 C 197.2694 14.8346 199.4252 15.2119 201.5802 15.455 C 204.0436 15.7327 206.5061 16.2888 208.9695 16.39 C 212.048 16.5165 215.1275 16.61 218.2061 16.61 C 221.9008 16.61 225.5954 16.5 229.2901 16.5 C 232.3686 16.5 235.4481 16.6232 238.5267 16.775 C 240.9901 16.8965 243.4526 17.4163 245.916 17.71 C 248.687 18.0405 251.458 18.5894 254.229 18.645 C 255.7688 18.6758 257.3076 18.7 258.8473 18.7 C 260.6947 18.7 262.542 15.9825 264.3893 15.73 C 266.5442 15.4357 268.7001 15.235 270.855 15.235 C 273.9335 15.235 277.013 15.2735 280.0916 15.345 C 281.6314 15.3807 283.1702 15.6337 284.7099 15.785 C 286.8648 15.9967 289.0207 16.2448 291.1756 16.445 C 293.3305 16.6452 295.4863 16.8179 297.6412 16.995 C 299.4885 17.1468 301.3359 17.435 303.1832 17.435 C 306.5703 17.435 309.9564 17.3959 313.3435 17.325 C 315.8069 17.2733 318.2694 16.3697 320.7328 16.335 C 323.1962 16.3004 325.6587 16.3042 328.1221 16.28 C 330.5855 16.2558 333.048 16.17 335.5115 16.17 C 337.6664 16.17 339.8222 16.445 341.9771 16.445 C 343.5168 16.445 345.0557 16.4291 346.5954 16.39 C 347.5191 16.3664 348.4427 14.8065 349.3664 14.465 C 350.9062 13.8957 352.445 13.365 353.9847 13.365 C 355.5245 13.365 357.0633 13.4123 358.6031 13.475 C 360.1428 13.5377 361.6816 13.827 363.2214 14.135 C 365.0687 14.5046 366.916 15.2559 368.7634 16.1586 C 370.3031 17.4402 371.8419 19.2094 373.3817 20.5386 C 374.9214 21.4489 376.4603 21.897 378 22 L378 22 C374.6667 22 371.3333 25.3 368 25.3 L25 25.3 C21.6667 25.3 18.3333 22 15 22 Z","foot":"M 13.1527 22 C 35.3206 20.35 45.4809 21.45 62.1069 22 S 95.3588 23.1 116.6031 22 S 148.9313 20.9 167.4046 22 S 195.1145 23.1 215.4351 22 S 240.374 21.45 257.9237 22.55 S 287.4809 22 306.8779 20.9 S 337.3588 22.55 355.8321 22 S 370.6107 22 379.8473 22.55 V 25.85 H 13.1527 Z","highlight":"M 33.4733 16.83 Q 40.8626 14.685 47.3282 14.575 M 51.9466 14.465 Q 57.4885 14.41 62.1069 14.96 M 99.0534 15.4 Q 106.4427 14.85 111.9847 15.4 M 157.2443 16.5 Q 173.8702 15.455 190.4962 15.95 M 267.1603 16.5 Q 273.626 15.95 279.1679 16.335 M 352.1374 14.85 Q 356.7557 14.685 362.2977 15.785","grains":[[35.3206,20.9,0.2275],[50.0992,18.865,0.208],[63.9542,20.46,0.26],[87.0458,20.955,0.195],[112.9084,21.23,0.26],[138.771,18.81,0.208],[149.855,20.515,0.26],[168.3282,20.79,0.195],[201.5802,21.01,0.2275],[226.5191,19.8,0.2145],[244.0687,20.955,0.2275],[274.5496,21.175,0.208],[295.7939,19.25,0.2275],[310.5725,17.875,0.195],[327.1985,20.79,0.26],[348.4427,21.065,0.195],[368.7634,22.605,0.2275]],"heights":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.1069,0.3331,0.671,1.135,1.6141,2.0948,2.5039,2.7723,2.9447,3.0406,3.0787,3.4622,4.332,5.0176,5.4588,5.8541,6.2077,6.5253,6.8117,7.0714,7.3139,7.5509,7.7752,7.9779,8.1511,8.2862,8.3757,8.4461,8.5073,8.5531,8.5776,8.5764,8.5579,8.5302,8.5012,8.4786,8.4702,8.4857,8.5212,8.5651,8.6056,8.6313,8.6255,8.5637,8.4651,8.3549,8.2586,8.1885,8.1289,8.0672,7.9911,7.8821,7.6541,7.3471,7.0494,6.8505,6.7874,6.7425,6.7036,6.6706,6.6438,6.6233,6.6092,6.6015,6.6002,6.6032,6.609,6.6169,6.6262,6.6361,6.6458,6.6546,6.6617,6.6676,6.6735,6.6805,6.6896,6.702,6.7433,6.9363,7.2328,7.5561,7.8279,7.9715,8.0129,8.0481,8.0779,8.1022,8.1207,8.1331,8.1393,8.1387,8.1301,8.1135,8.0891,8.057,8.0174,7.9677,7.7544,7.3531,6.886,6.4768,6.2169,5.9903,5.7716,5.5675,5.385,5.2308,5.1115,5.0339,5.0033,4.9939,4.9874,4.9828,4.9794,4.9763,4.9727,4.9678,4.9608,4.9509,4.8897,4.7337,4.5187,4.2787,4.0478,3.8619,3.7548,3.7533,3.8416,3.9946,4.1923,4.4149,4.642,4.8541,5.0785,5.3326,5.5962,5.8491,6.0714,6.253,6.4342,6.6153,6.7886,6.9461,7.0797,7.1814,7.2435,7.2597,7.2562,7.2485,7.2376,7.2244,7.2099,7.1951,7.1809,7.1684,7.1584,7.152,7.1503,7.1568,7.1724,7.194,7.2195,7.2461,7.2715,7.293,7.3084,7.3148,7.3144,7.3123,7.3086,7.3035,7.2968,7.2886,7.2789,7.2676,7.2548,7.2404,7.2245,7.2071,7.1706,7.0959,6.992,6.8701,6.7404,6.6134,6.4948,6.3591,6.2083,6.0533,5.905,5.7743,5.6719,5.6088,5.569,5.532,5.4983,5.4684,5.4425,5.4213,5.4053,5.3947,5.3903,5.3917,5.3978,5.4075,5.4199,5.4339,5.4487,5.4633,5.4767,5.4878,5.4958,5.4997,5.4978,5.4878,5.4706,5.4464,5.4164,5.3811,5.3412,5.2975,5.2506,5.1965,5.1095,4.9925,4.8544,4.7049,4.5532,4.4085,4.2797,4.1511,4.0115,3.8683,3.7293,3.6016,3.4928,3.4102,3.3613,3.3402,3.3235,3.3105,3.3024,3.3091,3.6061,4.2271,4.9839,5.6969,6.1797,6.3507,6.4709,6.5735,6.6566,6.7179,6.7546,6.7649,6.7632,6.7588,6.7518,6.7422,6.7301,6.7155,6.6984,6.6789,6.6571,6.611,6.5219,6.4087,6.2909,6.1863,6.0846,5.9801,5.8747,5.7702,5.6685,5.5715,5.4797,5.3914,5.3057,5.222,5.1395,5.0576,4.9738,4.875,4.7698,4.6734,4.6004,4.5662,4.5658,4.5687,4.5739,4.5812,4.5906,4.6021,4.6156,4.6312,4.6486,4.6679,4.7081,4.8194,4.9814,5.1691,5.3569,5.5189,5.6299,5.6686,5.6797,5.6879,5.6941,5.6993,5.7045,5.7107,5.7189,5.731,5.748,5.7676,5.7877,5.806,5.8205,5.8287,5.8253,5.7928,5.7391,5.6762,5.6165,5.5722,5.555,5.5574,5.5648,5.5775,5.596,5.7115,6.4714,7.3414,7.7657,8.1025,8.3797,8.5672,8.635,8.6284,8.6106,8.5834,8.5487,8.5039,8.4115,8.2732,8.1015,7.9091,7.6868,7.3985,7.0502,6.6494,6.205,5.6403,4.7246,3.7416,2.7477,1.7994,1.1208,0.6702,0.338,0.1169,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"inset":15,"right":378,"footHeight":3.3};
const snowBankModel={body:new Path2D(snowBankData.outline),foot:new Path2D(snowBankData.foot),
  highlight:new Path2D(snowBankData.highlight)};
const snowBankCanvas=document.createElement("canvas");
snowBankCanvas.width=786;snowBankCanvas.height=56;
const snowBankContext=snowBankCanvas.getContext("2d");
const snowBankTexture=document.createElement("canvas");
snowBankTexture.width=786;snowBankTexture.height=56;

// Shape changes are deterministic and share the same growth mask and export path.
// The default returns the exact approved SVG; alternatives keep its 15px margins
// and fit inside the same 8.635px peak-height budget before the thickness control.
const snowBankStyleDefinitions=[null,
  {power:2,lumps:[[.11,.095,.95],[.36,.11,1],[.65,.125,.8],[.87,.075,.9]]},
  {power:2,lumps:[[.045,.024,.8],[.16,.038,1],[.255,.023,.7],[.38,.043,.9],[.49,.027,.8],[.61,.032,1],[.70,.025,.75],[.82,.039,.9],[.94,.025,.7]]},
  {power:6,lumps:[[.18,.13,.95],[.54,.16,1],[.86,.07,.85]]},
  {power:4,lumps:[[.09,.085,1],[.28,.033,.75],[.39,.052,.85],[.64,.12,.9],[.77,.024,.65],[.93,.04,1]]}
];
let snowBankGeometryCache=null,snowBankPaintKey="";
function snowBankShapeGeometry(){
  const profile=Math.round(settings.linkSnowProfile),relief=settings.linkSnowRelief,density=settings.linkSnowDensity;
  const key=[profile,relief,density].join(":");
  if(snowBankGeometryCache?.key===key) return snowBankGeometryCache;
  if(profile===0 && relief===1 && density===1){
    return snowBankGeometryCache={key,body:snowBankModel.body,highlight:snowBankModel.highlight,
      heights:snowBankData.heights,outline:snowBankData.outline};
  }
  const {inset,right}=snowBankData,width=right-inset,peak=Math.max(...snowBankData.heights);
  const raw=Array(394).fill(0),heights=Array(394).fill(0);
  const taper=x=>smoothstep(inset,inset+10,x)*(1-smoothstep(right-10,right,x));
  const wrap=u=>((u%1)+1)%1;
  for(let x=inset+1;x<right;x++){
    const u=wrap(((x-inset)/width-.5)*density+.5);
    if(profile===0){
      const source=Math.max(inset+10,Math.min(right-10,inset+u*width));
      const a=Math.floor(source),f=source-a;
      raw[x]=snowBankData.heights[a]*(1-f)+snowBankData.heights[a+1]*f;
    }else{
      const style=snowBankStyleDefinitions[profile];
      raw[x]=2+style.lumps.reduce((sum,[center,radius,height])=>{
        const d=wrap(u-center+.5)-.5;
        return sum+height*5.6*Math.exp(-Math.pow(Math.abs(d/radius),style.power));
      },0);
    }
  }
  const rawPeak=Math.max(...raw);
  for(let x=inset+1;x<right;x++) heights[x]=Math.max(.1,4.5+(raw[x]/rawPeak*peak-4.5)*relief);
  const reduction=Math.min(1,peak/Math.max(...heights));
  for(let x=inset+1;x<right;x++) heights[x]=Number((heights[x]*reduction*taper(x)).toFixed(4));
  let outline="M"+inset+" 22",highlight="";
  for(let x=inset+1;x<right;x++){
    outline+=" L"+x+" "+(22-heights[x]).toFixed(4);
    if(heights[x]>.8) highlight+=(highlight?" L":"M")+x+" "+(22-heights[x]+.55).toFixed(4);
  }
  outline+=" L378 22 C374.6667 22 371.3333 25.3 368 25.3 L25 25.3 C21.6667 25.3 18.3333 22 15 22 Z";
  return snowBankGeometryCache={key,heights,outline,body:new Path2D(outline),highlight:new Path2D(highlight)};
}

function paintSnowBankTexture(geometry){
  const c=snowBankTexture.getContext("2d");c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,786,56);c.scale(2,2);
  const body=c.createLinearGradient(0,14.3,0,25.3);
  for(const [at,color] of [[0,"#fff"],[.49,"#fbfdff"],[.83,"#edf2f6"],[1,"#fafafa"]]) body.addColorStop(at,color);
  c.fillStyle=body;c.fill(geometry.body);
  c.save();c.clip(geometry.body);
  const foot=c.createLinearGradient(0,20.35,0,25.3);
  foot.addColorStop(0,"rgba(196,210,223,0)");foot.addColorStop(.55,"rgba(196,210,223,.17)");foot.addColorStop(1,"rgba(196,210,223,0)");
  c.fillStyle=foot;c.fill(snowBankModel.foot);
  c.strokeStyle="rgba(255,255,255,.83)";c.lineWidth=1.1;c.lineCap="round";c.stroke(geometry.highlight);
  c.fillStyle="rgba(213,224,233,.24)";
  for(const [x,y,r] of snowBankData.grains){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  c.restore();
}
paintSnowBankTexture(snowBankModel);

let snowBankCache=null;
function snowBankContacts(cardY){
  const key=cardY+":"+settings.offsetY;
  if(snowBankCache?.key===key) return snowBankCache.columns;
  const units=W/393,columns=[];
  for(let x=0;x<=393;x+=3){
    const arrivals=routes.map(route=>{
      const points=route.samples,px=x*units;
      let i=1;while(i<points.length-1 && points[i][0]<px) i++;
      const a=points[i-1],b=points[i],u=clamp((px-a[0])/(b[0]-a[0]));
      const distance=a[2]+(b[2]-a[2])*u;
      const born=route.delay+distance/points.at(-1)[2]*(end-route.delay);
      const y=(a[1]+(b[1]-a[1])*u+syncEffectPlacement())/units;
      const fall=Math.max(.10,Math.min(.55,Math.sqrt(Math.max(0,cardY-y)*2/560)));
      return born*linkDuration/sourceDuration+fall;
    });
    columns.push({x,arrivals});
  }
  snowBankCache={key,columns};return columns;
}
function snowBankAmount(time,column){
  if(time<=0 || !settings.linkSnowEnabled || !Object.values(layers).some(Boolean)) return 0;
  return column.arrivals.reduce((sum,contact,lane)=>{
    // Keep enough settling time at the far edge, including the slowest setting.
    const jitter=.028*Math.sin(column.x*.19+lane*2.3);
    const start=Math.max(.10,Math.min(linkDuration-settings.linkSnowSettle-.05,contact+jitter));
    return sum+[.64,.36][lane]*smoothstep(start,start+settings.linkSnowSettle,time);
  },0);
}
// Match the card at contact without fading the snow's alpha into the red page.
// These two small canvases are allocated once; completed snow reuses the result.
const snowBankContactCanvas=document.createElement("canvas");
snowBankContactCanvas.width=786;snowBankContactCanvas.height=80;
const snowBankContactContext=snowBankContactCanvas.getContext("2d");
const snowBankContactRamp=document.createElement("canvas");
snowBankContactRamp.width=1;snowBankContactRamp.height=8;
const snowBankContactRampContext=snowBankContactRamp.getContext("2d");
const snowBankContactGradient=snowBankContactRampContext.createLinearGradient(0,0,0,8);
snowBankContactGradient.addColorStop(0,"rgba(255,255,255,0)");
snowBankContactGradient.addColorStop(.4,"rgba(255,255,255,.25)");
snowBankContactGradient.addColorStop(.85,"#fff");
snowBankContactGradient.addColorStop(1,"#fff");
snowBankContactRampContext.fillStyle=snowBankContactGradient;
snowBankContactRampContext.fillRect(0,0,1,8);
const snowBankContactCache={key:null,builds:0};
function snowBankContactTexture(texture,cardY,key=null){
  if(key!==null && key===snowBankContactCache.key) return snowBankContactCanvas;
  snowBankContactCache.key=key;snowBankContactCache.builds++;
  const c=snowBankContactContext,scale=2;
  c.globalCompositeOperation="source-over";
  c.clearRect(0,0,786,80);c.drawImage(texture,0,0);
  // source-atop preserves the original silhouette and every transparent pixel.
  c.globalCompositeOperation="source-atop";
  c.drawImage(snowBankContactRamp,0,(cardY-2)*scale,786,2*scale);
  c.fillStyle="#fff";c.fillRect(0,cardY*scale,786,Math.max(0,80-cardY*scale));
  c.globalCompositeOperation="source-over";
  return snowBankContactCanvas;
}
function snowBankExitPose(pageTime,geometry,exit=getSnowBankExitTiming()){
  const progress=exit.enabled ? smoothstep(exit.start,exit.end,pageTime) : 0;
  const travel=(Math.max(...geometry.heights)+(geometry.footHeight??snowBankData.footHeight))*settings.linkSnowThickness+1;
  return {shift:travel*progress,visible:pageTime<exit.end};
}
function drawSnowBank(context,time,pageTime,exit,cardTop,stageTop){
  if(!settings.linkSnowEnabled || !Object.values(layers).some(Boolean)) return;
  const png=Boolean(settings.linkSnowMaterial);
  if(png && !snowBankPngPrepared) return;
  const geometry=png ? configureSnowBankPosition().geometry : snowBankShapeGeometry(),pose=snowBankExitPose(pageTime,geometry,exit);
  const heightOffset=png ? Math.max(...geometry.heights)*(1-settings.linkSnowThickness) : 0;
  if(!pose.visible) return;
  const columns=snowBankContacts(cardTop-stageTop);
  const settledAt=linkMotionTime(exit.start*settings.speed);
  const finish=smoothstep(settledAt-.24,settledAt,time);
  const growth=columns.map(column=>snowBankAmount(time,column));
  if(!growth.some(value=>value>1e-6)) return;
  let texture;
  if(png){
    const complete=time>=settledAt;
    texture=SnowbankPNG.drawGrowing(snowBankPngPrepared,(x,delay)=>{
      const amount=snowBankAmount(Math.max(0,time-delay),columns[x/3]);
      return amount+(1-amount)*finish;
    },complete,heightOffset);
  }else{
    if(snowBankPaintKey!==geometry.key){paintSnowBankTexture(geometry);snowBankPaintKey=geometry.key;}
    const c=snowBankContext;
    c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-over";c.globalAlpha=1;
    c.clearRect(0,0,786,56);c.drawImage(snowBankTexture,0,0);
    c.save();c.scale(2,2);c.globalCompositeOperation="destination-in";
    c.beginPath();
    columns.forEach((column,i)=>{
      const y=22-geometry.heights[column.x]*(growth[i]+(1-growth[i])*finish);
      if(i===0)c.moveTo(column.x,y);else c.lineTo(column.x,y);
    });
    for(let i=columns.length-1;i>=0;i--){
      const amount=growth[i]+(1-growth[i])*finish;
      c.lineTo(columns[i].x,22+snowBankData.footHeight*amount);
    }
    c.closePath();c.fillStyle="#fff";c.fill();c.restore();texture=snowBankCanvas;
  }
  if(png){
    const cardY=22-pose.shift-heightOffset;
    const key=time>=settledAt ? snowBankPngPrepared.offsetKey+":"+cardY : null;
    texture=snowBankContactTexture(texture,cardY,key);
  }
  const units=context.canvas.width/393;
  context.save();context.globalAlpha=1;context.globalCompositeOperation="source-over";
  context.beginPath();
  // Half a design pixel of card-colored overlap prevents resampling hairlines.
  const overlap=png?.5:Math.min(1,snowBankData.footHeight*settings.linkSnowThickness);
  context.rect(0,0,context.canvas.width,(cardTop+overlap)*units);
  context.clip();
  context.translate(0,(cardTop+pose.shift+heightOffset)*units);
  context.scale(units,units*(png?1:settings.linkSnowThickness));
  context.drawImage(texture,0,-22,393,png?snowBankPngData.height:28);
  if(layers.dust || layers.core){
    for(let i=1;i<columns.length;i+=4){
      const column=columns[i];
      if(column.x<=snowBankData.inset || column.x>=snowBankData.right) continue;
      const start=Math.max(.10,Math.min(linkDuration-settings.linkSnowSettle-.05,column.arrivals[0]+.028*Math.sin(column.x*.19)));
      const p=(time-(start-.23))/.30;
      if(p<=0 || p>=1)continue;
      const y=-3-(1-p*p)*(8+(i%5)*2),x=column.x+Math.sin(i*2.7)*(1-p)*2;
      context.globalAlpha=smoothstep(0,.18,p)*(1-smoothstep(.72,1,p))*.72;
      context.fillStyle="#fff";context.beginPath();context.arc(x,y,.35+(i%3)*.14,0,Math.PI*2);context.fill();
    }
  }
  context.restore();
}

function render(time){
  const linkTime=Math.min(time,linkDuration);
  time=linkTime*(sourceDuration/linkDuration);
  context.globalCompositeOperation="source-over";
  context.globalAlpha=1;
  context.clearRect(0,0,W,H);
  const groups=routes.map((_,lane)=>linkGroupProfile(time,lane));
  const scene=snowDepthScene(context,W/393,clamp(settings.linkDepth/.30));
  linkSceneOccluders(scene,time,groups);
  for(const group of groups){
    renderLinkLane(time,group,scene);
    if(layers.flakes) drawLinkFlakes(time,group,scene);
  }
  scene.draw();
  context.globalAlpha=1;
  context.globalCompositeOperation="destination-in";
  context.fillStyle=linkEdgeMask;
  context.fillRect(0,0,W,H);
  context.globalCompositeOperation="source-over";
}
function renderLinkLane(time,group,scene){
  const {lane}=group;
  const {particles,mist,chunks,grainSize}=appearance.link.intensity;
  const finishFade=1-smoothstep(sourceDuration-.60,sourceDuration,time);
  const focus=clamp((time-.2)/3.6);
  if(layers.mist){
    for(const fog of fogPoints){
      if(fog.route!==routes[lane]) continue;
      const age=time-fog.born;
      if(age<0 || age>2.75) continue;
      const emission=1-smoothstep(3.60,4.02,fog.born);
      if(emission<=0) continue;
      const headWeight=Math.exp(-age*2.5);
      const [fogX,fogY]=fogPosition(fog,age);
      const z=linkParticleDepth(fog.route,fog.born,age,0,true);
      const spatial=linkSpatialProfile(z,fogX);
      const intensity=(settings.frontMist*headWeight*.66+settings.tailMist*.71*(1-headWeight))*
        mist*
        (.44+focus*.56)*(1-age/2.75)**1.5*smoothstep(0,.32,age)*fog.variation*emission*finishFade;
      const [x,y,localScale]=linkTailProjection(group,age,fogX,fogY,spatial.depth);
      const radius=fog.radius*settings.fogScale*(.90+.16*(1-Math.exp(-age*1.2)))*(1+spatial.depth*.45)*localScale;
      linkSceneImage(scene,group,fogSprite,x,y,radius,radius*.72,
        intensity*.29*spatial.mist,z,false,fog.tilt,true);
    }
  }
  for(const dot of dotParticles){
    if(dot.lane!==lane) continue;
    if(dot.dust ? !layers.dust || dot.choice>=settings.count*particles/1.8 : !layers.core) continue;
    const age=time-dot.born,lifetime=settings.life*dot.lifetime*(dot.dust?1:1.13);
    if(age<0 || age>lifetime) continue;
    const z=linkParticleDepth(routes[lane],dot.born,age,dot.sprite,dot.dust);
    const spatial=linkSpatialProfile(z,dot.x);
    const pocket=.58+.42*(.5+.5*Math.sin(dot.born*19+dot.phase%6.28))**2;
    if(!dot.dust && dot.choice>pocket*spatial.coreShare) continue;
    if(dot.dust && dot.chunk.rank<settings.chunkShare*chunks){
      drawLinkChunk(dot,age,lifetime,finishFade*spatial.grainLight,{
        painter:context,x:dot.x,y:dot.y,tx:dot.chunk.tx,ty:dot.chunk.ty,
        scale:1,group,depth:spatial.depth,scene,z
      },spatial.grainSize*grainSize,spatial.spread);
      continue;
    }
    const progress=clamp((dot.born-.1)/end);
    const {alpha,radius}=snowDotLook(dot,age,lifetime,progress,settings.head);
    const plume=.84+.30*Math.sin(dot.born*13+dot.phase%6.28);
    const spread=(dot.dust ? (36+90*progress+72*age)*settings.spread*spatial.spread :
      (9+age*13)*settings.width*spatial.beam)*plume;
    const curl=Math.sin(dot.phase+age*2.2)*age*(dot.dust?14:6);
    const sourceX=dot.x+age*(dot.vx+21)+dot.side*spread*(dot.dust?.65:.70)+curl;
    const sourceY=dot.y+age*dot.vy+dot.cross*spread+curl*.65;
    const [x,y,localScale]=linkTailProjection(group,age,sourceX,sourceY,spatial.depth);
    const r=radius*spatial.grainSize*localScale*(dot.dust ? grainSize : 1);
    linkSceneImage(scene,group,grainSprites[dot.sprite],x,y,r,r,
      alpha*finishFade*spatial.grainLight,z,!dot.dust);
  }
  if(layers.core){
    if(settings.orbitAmount>0) drawOrbitParticles(orbitDust[lane],time,finishFade,undefined,context,group,scene);
    for(const stream of orbitStreams.slice(0,settings.streamCount-2)){
      if(stream.route===lane) drawOrbitParticles(stream.particles,time,finishFade,stream,context,group,scene);
    }
  }
}
function drawLinkFlakes(time,group,scene){
  const finishFade=1-smoothstep(sourceDuration-.60,sourceDuration,time);
  const {intensity,flakeSize}=appearance.link;
  const count=Math.round(settings.flakes*intensity.flakes);
  const bounds={min:settings.linkFlakeMin*Math.min(1,flakeSize),max:settings.linkFlakeMax,units:W/393,groupScale:1};
  for(const flake of snowflakes){
    if(flake.route!==routes[group.lane] || flake.i>=count) continue;
    const elapsed=time-flake.born;
    if(elapsed<0 || elapsed>flake.life) continue;
    const progress=elapsed/flake.life;
    const fade=smoothstep(0,.09,progress)*(1-smoothstep(.70,1,progress))*finishFade;
    const foreground=linkForegroundFlakes.has(flake.i) && settings.linkDepth>0;
    const big=flake.large<settings.large || foreground;
    const z=linkParticleDepth(flake.route,flake.born,elapsed,flake.i,true);
    const spatial=linkSpatialProfile(z,flake.birthX);
    const naturalSize=flake.size*particleScale*(big?3.45:1.65)*spatial.size;
    const size=(foreground?Math.min(naturalSize,W/393*25):naturalSize)*settings.linkFlakeSize*flakeSize;
    const draw=()=>{
      context.save();context.translate(0,syncEffectPlacement());
      drawCrystal(flake,elapsed,size,big,fade*spatial.light*group.opacity,undefined,context,bounds);
      context.restore();
    };
    if(scene) scene.crystal(z,draw);else draw();
  }
}
const heroContext=heroCanvas.getContext("2d");
const heroWidth=heroCanvas.width/2, heroHeight=heroCanvas.height/2;
// Continue the established powder and snowfall random sequence.
const heroRandom=randomGenerator(642234931);
const heroPairScale=heroWidth/W;
const heroArtworkHeight=121; // 207 px at the screenshot's 672 / 393 scale.
function heroCrystalBounds(prefix){
  return {
    min:settings[prefix+"Min"]*heroArtworkHeight*appearance.hero.flakeSize,
    max:settings[prefix+"Max"]*heroArtworkHeight*appearance.hero.flakeSize,
    units:1,groupScale:1
  };
}
const heroPairRate=4.55;
const heroPreRoll=.16;
function createHeroLaneRoutes(){
  const x=settings.heroTurnX*heroWidth;
  const y=77;
  const riseY=Math.min(y-5,99-settings.heroRiseHeight);
  const entryX=heroWidth-8, orbitX=Math.max(entryX-54,x+28);
  const sweepX=x+(orbitX-x)*.54;
  const sweepHandle=Math.min(32,(sweepX-x)*.55);
  const nearCurves=[
    [[orbitX,y+11],[orbitX-18,y-4],[orbitX-49,y-34],[orbitX-21,y-33]],
    [[orbitX-21,y-33],[orbitX+7,y-32],[orbitX+25,y-9],[orbitX+21,y+16]],
    [[orbitX+21,y+16],[orbitX+17,y+31],[sweepX+32,y+38],[sweepX,y+36]],
    [[sweepX,y+36],[sweepX-sweepHandle,y+36-sweepHandle/16],[x+27,y+9],[x,y]]
  ];
  function cubic(points,t){
    const u=1-t, [a,b,c,d]=points;
    return a.map((value,axis)=>u**3*value+3*u*u*t*b[axis]+3*u*t*t*c[axis]+t**3*d[axis]);
  }
  const paths=[
    t=>cubic([[entryX,108],[entryX-18,106],
      [orbitX+18,y+26],nearCurves[0][0]],t),
    t=>{
      const progress=t*nearCurves.length;
      const index=Math.min(nearCurves.length-1,Math.floor(progress));
      return cubic(nearCurves[index],progress-index);
    },
    t=>cubic([[x,y],[x-18,y-6],[x-30,riseY+(y-riseY)*.32],[x-30,riseY]],t)
  ];
  return [0,1].map(lane=>paths.map((path,segment)=>{
    const samples=[];
    let distance=0;
    for(let index=0;index<=192;index++){
      const t=index/192, [px,py]=path(t);
      const [ax,ay]=path(Math.max(0,t-.00001)), [bx,by]=path(Math.min(1,t+.00001));
      const length=Math.hypot(bx-ax,by-ay);
      const tx=(bx-ax)/length, ty=(by-ay)/length;
      const side=lane===0 ? 1 : -1;
      const angle=2*Math.PI*t;
      const across=side*(segment===1 ? (8+8*Math.sin(Math.PI*t)**2)*Math.cos(angle) :
        segment===0 ? 8 : 8+7*smoothstep(.07,.76,t));
      const orbitWeight=segment===1 ? Math.sin(Math.PI*t)**2 : 0;
      const swing=.52+.48*smoothstep(.34,.57,t);
      const depth=segment===1 ? .5+side*(.16*Math.cos(angle)+.38*Math.sin(angle)*swing) :
        .5+side*.16*(segment===2 ? 1-smoothstep(0,1,t) : 1);
      const crossing=segment===1 ? 1-smoothstep(.04,.37,Math.abs(Math.cos(angle))) : 0;
      // Use the join tangent at the start of the climb and rotate it gradually.
      const climbBlend=segment===2 ? smoothstep(0,1,t) : 1;
      const normalTx=-(1-climbBlend)*3/Math.sqrt(10)+tx*climbBlend;
      const normalTy=-(1-climbBlend)/Math.sqrt(10)+ty*climbBlend;
      const laneX=px-normalTy*across,laneY=py+normalTx*across;
      const previous=samples[samples.length-1];
      if(previous) distance+=Math.hypot(laneX-previous.x,laneY-previous.y);
      // Preserve the base arc lengths for timing and project the tilt afterward.
      const tiltX=(laneX-(orbitX-24))*.26*orbitWeight;
      const tiltY=((laneY-(y-2))*.16+10)*orbitWeight;
      samples.push({x:laneX,y:laneY,depth,crossing,tx,ty,distance,tiltX,tiltY});
    }
    return {samples,distance};
  }));
}
heroLaneRoutes=createHeroLaneRoutes();
heroTiming=getHeroTiming();
function heroSegmentProgress(progress,startSlope,endSlope){
  if(progress<=0) return progress*startSlope;
  const t=Math.min(1,progress);
  // Integrate a velocity curve with a long steady middle section. The joins
  // retain matching velocities without a cubic speed hump around the loop.
  const rampIn=.20,rampOut=.24;
  const cruise=(1-rampIn*startSlope/2-rampOut*endSlope/2)/(1-(rampIn+rampOut)/2);
  const integral=u=>u*u*u-u*u*u*u/2;
  if(t<rampIn) return startSlope*t+(cruise-startSlope)*rampIn*integral(t/rampIn);
  const first=rampIn*(startSlope+cruise)/2;
  if(t<=1-rampOut) return first+cruise*(t-rampIn);
  const u=(t-(1-rampOut))/rampOut;
  return first+cruise*(1-rampOut-rampIn)+cruise*rampOut*u+
    (endSlope-cruise)*rampOut*integral(u);
}
function heroLane(time,lane){
  const delayed=time-lane*.032;
  const {orbitStart,orbitEnd,rise}=heroTiming;
  const boundaries=[0,orbitStart,orbitEnd,rise];
  const segment=delayed<orbitStart ? 0 : delayed<orbitEnd ? 1 : 2;
  const segments=heroLaneRoutes[lane];
  const {samples,distance}=segments[segment];
  const progress=(delayed-boundaries[segment])/(boundaries[segment+1]-boundaries[segment]);
  const speed=distance/(boundaries[segment+1]-boundaries[segment]);
  // Match speed at the entry, large-loop and upward-path joins.
  const speedAtJoin=(neighbor)=>{
    const otherSpeed=segments[neighbor].distance/(boundaries[neighbor+1]-boundaries[neighbor]);
    return 2*otherSpeed/(speed+otherSpeed);
  };
  const startSlope=segment===0 ? 1 : segment===2 ?
    segments[1].distance/(orbitEnd-orbitStart)/speed : speedAtJoin(segment-1);
  const endSlope=segment===2 ? 1 : speedAtJoin(segment+1);
  // Cruise at the same average arc speed as the text-link flow. Only the final
  // upward throw decelerates, so its join cannot speed up the preceding loop.
  const target=(segment<2 ? Math.min(1,progress) :
    heroSegmentProgress(progress,startSlope,endSlope))*distance;
  let low=0,high=samples.length-1;
  if(target<=0) high=1;
  else while(high-low>1){
    const middle=(low+high)>>1;
    if(samples[middle].distance<target) low=middle;
    else high=middle;
  }
  const a=samples[low], b=samples[high];
  const fraction=(target-a.distance)/(b.distance-a.distance);
  const blend=key=>a[key]+(b[key]-a[key])*fraction;
  const depth=clamp(blend("depth"));
  const view=heroPerspective(depth);
  return {x:blend("x")+blend("tiltX")*view.depth,y:blend("y")+blend("tiltY")*view.depth,
    depth,crossing:blend("crossing"),tx:blend("tx"),ty:blend("ty")};
}
function heroPairBirth(sourceTime,lane){
  // Changing the final ascent must not redistribute particles along the loop.
  const referenceRise=heroTiming.orbitEnd+.75;
  const projected=(sourceTime-routes[lane].delay)/(end-routes[lane].delay)*
    (referenceRise+heroPreRoll)-heroPreRoll;
  return projected<=heroTiming.orbitEnd ? projected : heroTiming.orbitEnd+
    (projected-heroTiming.orbitEnd)/.75*settings.heroRiseTime;
}
let heroPairDots=buildHeroPairDots();
function buildHeroPairDots(){
  return dotParticles.map(dot=>{
    const lane=dot.lane;
    const born=heroPairBirth(dot.born,lane);
    const pose=heroLane(born,lane);
    const pocket=.66+.34*(.5+.5*Math.sin(dot.born*19+dot.phase%6.28))**2;
    return {dot,born,pose,coreVisible:dot.choice<=pocket};
  }).sort((a,b)=>a.pose.depth-b.pose.depth || a.born-b.born);
}
function heroPerspective(depth){
  const z=(depth*2-1)*Math.min(1.5,settings.heroFlightDepth);
  return {depth:z,scale:1+z*.14,
    opacity:1-Math.max(0,-z)*settings.heroAir*.45};
}
function heroDepthSize(depth){
  // One restrained projection, instead of multiplying two size envelopes.
  const z=(depth*2-1)*Math.min(1.5,settings.heroFlightDepth);
  return 1+z*.16*clamp(settings.heroDepthScale/.25);
}
function heroSpatialProfile(depth){
  const z=(depth*2-1)*Math.min(1.5,settings.heroFlightDepth);
  const distance=z*settings.heroDepthScale;
  return {depth:distance,size:heroDepthSize(depth),beam:1+z*.12,
    spread:1+z*.15,light:1-Math.max(0,-z)*settings.heroAir*.45};
}
function curtainNoise(seed){
  const value=Math.sin(seed*12.9898+78.233)*43758.5453;
  return value-Math.floor(value);
}
function heroReleaseTime(lane,lag,seed=.5){
  return heroTiming.curtain+(lane ? .023 : 0)+
    .14*smoothstep(0,.63,lag)+.043*seed;
}
function heroExitOffset(time,lane){
  const age=Math.max(0,time-heroTiming.rise);
  const tip=heroLane(heroTiming.rise+lane*.032,lane);
  const travel=10*(1-Math.exp(-age/.16));
  return {x:tip.tx*travel,y:tip.ty*travel};
}
function heroPeelMotion(x,y,pose,seed,lag,age,falls){
  if(age<=0) return {x,y};
  const heading=curtainNoise(seed+7);
  const depth=curtainNoise(seed+19);
  const endX=heroWidth*(.055+.89*heading);
  const width=1-.57*smoothstep(.14,.76,lag);
  const duration=.44+.15*curtainNoise(seed+45);
  const t=clamp(age/duration);
  // Ease out from the rising stream, with no extra early horizontal acceleration.
  const lateral=smoothstep(0,1,t);
  const height=(10+depth*38)*(1-.49*smoothstep(.13,.78,lag));
  const lift=Math.min(Math.max(0,y-3),height);
  const arch=Math.sin(Math.PI*lateral*.78);
  const drift=.10*(1-Math.exp(-age/.10));
  const fallAge=Math.max(0,age-duration);
  const fall=falls ? 64*(fallAge-.12*(1-Math.exp(-fallAge/.12))) : 0;
  return {
    x:x+(endX-x)*lateral*width+pose.tx*21*drift,
    y:y-lift*arch+pose.ty*16*drift*(lift>4?1:0)+fall
  };
}
function heroTrailMotion(dot,pose,elapsed,loosen=0){
  const age=elapsed*heroPairRate;
  const scale=heroPairScale*heroDepthSize(pose.depth);
  const spatial=heroSpatialProfile(pose.depth);
  const plume=.84+.22*Math.sin(dot.born*13+dot.phase%6.28);
  const spread=(dot.dust ? (19+15*age)*settings.heroTrailSpread*spatial.spread :
    (9+age*13)*settings.heroTrailWidth*spatial.beam)*plume*(1+loosen*(dot.dust?.62:.35));
  const curl=Math.sin(dot.phase+age*2.2)*age*(dot.dust ? 4 : 6)*settings.heroTrailWidth;
  const along=dot.dust ? dot.side*spread*.35-age*1.7 : dot.side*spread*.70+age*dot.vx*.28;
  const across=dot.cross*spread+curl;
  return {x:pose.x+(pose.tx*along-pose.ty*across)*scale,
    y:pose.y+(pose.ty*along+pose.tx*across)*scale};
}
function heroParticleProjection(position,pose,elapsed,seed=0,peeled=0,dust=false){
  const layer=dust?((Math.floor(seed)%3)-1)*.18:0;
  const original=pose.depth*2-1+layer;
  const z=Math.max(-1,Math.min(1,original+layer*smoothstep(0,.50,peeled)))*
    Math.min(1.5,settings.heroFlightDepth);
  const p=settings.heroParallax;
  const envelope=1-Math.exp(-Math.max(0,elapsed)/.24);
  const release=1-smoothstep(0,.45,peeled);
  const travel=z*p*Math.min(elapsed,.85)*3.8*release;
  return {x:position.x+pose.tx*travel+z*p*2*envelope,
    y:position.y+pose.ty*travel-z*p*2.4*envelope,
    z,light:1-Math.max(0,-z)*settings.heroAir*.45};
}
function heroSceneOccluders(scene,time){
  const until=Math.min(time,heroTiming.rise);
  for(let lane=0;lane<2;lane++){
    for(let age=.012;age<settings.heroTrailLife;age+=.018){
      const born=until-age;
      if(born<0) continue;
      const lag=Math.max(0,heroTiming.curtain-born);
      const release=heroReleaseTime(lane,lag,.5);
      if(time>release+.10) continue;
      const pose=heroLane(born,lane);
      const p=heroParticleProjection(pose,pose,age);
      scene.occluder({...p,radius:(3.3+age*2)*settings.heroTrailWidth,
        alpha:Math.pow(1-age/settings.heroTrailLife,1.1)*(1-smoothstep(0,.10,time-release))});
    }
  }
}

function heroGroupProfile(time,lane){
  const pose=heroLane(Math.min(time,heroTiming.rise),lane);
  const {depth,opacity}=heroPerspective(pose.depth);
  return {lane,depth,opacity,flakeScale:1+depth*.18};
}
function drawHeroPair(time){
  if(!layers.core && !layers.dust && !layers.flakes && !layers.mist) return;
  const scene=snowDepthScene(heroContext,1,clamp(settings.heroFlightDepth));
  const groups=routes.map((_,lane)=>heroGroupProfile(time,lane));
  heroSceneOccluders(scene,time);
  for(const {lane} of groups) drawHeroPairLane(time,lane,scene);
  drawHeroFlowFlakes(time,groups,scene);
  scene.draw();
}
function drawHeroPairLane(time,lane,scene){
  const {rise,curtain}=heroTiming;
  const {particles,mist,grainSize}=appearance.hero.intensity;
  const loosenAt=sample=>smoothstep(curtain-.19,curtain+.13,sample);
  if(layers.mist){
    for(const [i,fog] of fogPoints.entries()){
      if(i%2!==lane) continue;
      const born=heroPairBirth(fog.born,lane);
      const lag=Math.max(0,curtain-born);
      const release=Math.max(born+.035,heroReleaseTime(lane,lag,curtainNoise(i+63)));
      const peeled=Math.max(0,time-release);
      const sample=Math.min(time,release,rise);
      const age=(sample-born)*heroPairRate;
      if(age<0 || age>=2.32 || peeled>.70) continue;
      const intensity=settings.heroTrailMist*mist*smoothstep(0,.24,age)*
        (1-age/2.32)**1.44*fog.variation*(1-smoothstep(3.60,4.06,fog.born));
      const pose=heroLane(born+(sample-born)*.40,lane);
      const {x,y,tx,ty,depth,crossing}=pose;
      const scale=heroPairScale*heroDepthSize(depth);
      const across=(fog.y-fog.birthY)*scale*(.46+.17*loosenAt(sample));
      const exit=heroExitOffset(Math.min(time,release),lane);
      const position=heroPeelMotion(x-ty*across+exit.x*.65,y+tx*across+exit.y*.65,pose,i*7.3,lag,peeled,false);
      const radius=fog.radius*scale*(1.10+.58*smoothstep(0,.37,peeled));
      const safety=heroFallOpacity(position.x,position.y,.82)*(position.x<155 && position.y>21?.53:1);
      const projected=heroParticleProjection(position,pose,age/heroPairRate,i,peeled,true);
      scene.image(fogSprite,projected.x,projected.y,radius,radius*.73,
        intensity*.88*safety*(1-crossing*.40)*(1-smoothstep(.08,.68,peeled))*projected.light,
        projected.z,lane,false,fog.tilt,true);
    }
  }
  for(const {dot,born,pose,coreVisible} of heroPairDots){
    if(dot.lane!==lane) continue;
    if(dot.dust ? !layers.dust || dot.choice>=settings.count*particles/1.8 : !layers.core || !coreVisible) continue;
    const lifetime=settings.heroTrailLife*(.87+.26*(dot.lifetime-.6)/.4)*(dot.dust?.69:1);
    if(born>time || time<curtain && time-born>=lifetime) continue;
    const lag=Math.max(0,curtain-born);
    const seed=curtainNoise(dot.phase);
    const release=Math.max(born+.025,heroReleaseTime(lane,lag,seed));
    const peeled=Math.max(0,time-release);
    const sample=Math.min(time,release,rise);
    const elapsed=sample-born;
    const falls=dot.dust && seed<.19 && settings.heroSnowCount>0 && lag<.44;
    const fade=falls ? (1-smoothstep(.55,1.10,peeled))*(1+smoothstep(.14,.46,peeled)*(settings.heroSnowOpacity-1)) :
      1-smoothstep(.10,.54+.15*seed,peeled);
    if(elapsed<0 || elapsed>=lifetime || fade<=.004) continue;
    const flight=dot.dust ? heroLane(born+elapsed*.48,lane) : {
      ...pose,depth:heroLane(born+elapsed*.10,lane).depth
    };
    const scale=heroPairScale*heroDepthSize(flight.depth);
    const look=snowDotLook(dot,elapsed*heroPairRate,lifetime*heroPairRate,clamp((dot.born-.1)/end),settings.heroTrailHead);
    const position=heroTrailMotion(dot,flight,elapsed,loosenAt(sample));
    const exit=heroExitOffset(Math.min(time,release),lane);
    const peeledPosition=heroPeelMotion(position.x+exit.x,position.y+exit.y,flight,dot.phase,lag,peeled,falls);
    const {x,y,z,light}=heroParticleProjection(peeledPosition,flight,elapsed,dot.sprite,peeled,dot.dust);
    const depthLight=(.89+.11*flight.depth)*light;
    const clarity=dot.dust ? .91 : 1.75+.38*Math.exp(-elapsed*12);
    const taper=dot.dust ? .88*(1-.26*elapsed/lifetime) : 1.40;
    const dispersed=smoothstep(0,.32,peeled);
    const safety=1-dispersed*(1-heroFallOpacity(x,y,.75));
    const radius=look.radius*scale*taper*(1-.53*dispersed)*(dot.dust ? grainSize : 1);
    scene.image(grainSprites[dot.sprite],x,y,radius,radius,
      look.alpha*fade*depthLight*clarity*safety*(1-.28*dispersed),z,lane,!dot.dust);
  }
}
function drawHeroFlowFlakes(time,groups,scene){
  if(!layers.flakes || !settings.heroFlowFlakes || time>heroTiming.curtainEnd+.1) return;
  const count=Math.round(settings.heroFlowFlakes*appearance.hero.intensity.flakes);
  const bounds=heroCrystalBounds("heroFlowFlake");
  const placed=[];
  const near=groups.reduce((a,b)=>a.depth>=b.depth?a:b);
  const slots=[
    {lag:.14,side:-1,offset:15,size:.93},
    {lag:.29,side:1,offset:9,size:.45},
    {lag:.43,side:-1,offset:12,size:.30},
    {lag:.56,side:1,offset:13,size:.50},
    {lag:.68,side:-1,offset:10,size:.32},
    {lag:.80,side:1,offset:11,size:.43},
    {lag:.91,side:-1,offset:14,size:.25},
    {lag:1.02,side:1,offset:11,size:.33}
  ];
  const style=settings.heroFlowFlakeStyle;
  for(const [index,slot] of slots.entries()){
    if(placed.length>=count) break;
    const lane=index%2===0 ? 0 : 1;
    const group=groups[lane];
    const release=heroReleaseTime(lane,slot.lag,index/slots.length);
    const peeled=Math.max(0,time-release);
    const travelTime=Math.min(time,release,heroTiming.rise);
    const at=travelTime-slot.lag;
    if(at<=0) continue;
    const pose=heroLane(at,lane);
    const exit=heroExitOffset(Math.min(time,release),lane);
    const lead=placed.length===0;
    const offset=slot.offset+2*Math.sin(time*4+index);
    const sourceX=pose.x-pose.ty*slot.side*offset-(lead ? 11 : 0)+exit.x;
    const sourceY=pose.y+pose.tx*slot.side*offset-(lead ? 13 : 4)+exit.y;
    const {x,y}=heroPeelMotion(sourceX,sourceY,pose,slot.lag*37,slot.lag+.45,peeled,false);
    const size=Math.min(bounds.max,bounds.min+(bounds.max-bounds.min)*
      (lead ? .93 : slot.size)*group.flakeScale);
    const radius=size*Math.SQRT1_2+1;
    if(x<radius || x>heroWidth-radius || y<radius || y>heroArtworkHeight-radius) continue;
    if(placed.some(other=>Math.hypot(x-other.x,y-other.y)<radius+other.radius+settings.heroFlowFlakeGap)) continue;
    const fish=(1-smoothstep(23,41,Math.abs(x-333)))*(1-smoothstep(14,31,Math.abs(y-28)));
    const drum=(1-smoothstep(23,39,Math.abs(x-330)))*(1-smoothstep(17,30,Math.abs(y-88)));
    const safety=(1-(lead?.28:.54)*Math.max(fish,drum))*(x<155 && y>21?.64:1);
    const fade=(1-smoothstep(.10,.46,peeled))*smoothstep(0,.12,at)*safety*
      (lead ? .94 : group===near ? .76 : .62);
    const flake=snowflakes[index];
    const age=time*.63+index*.11;
    const detailed=style===2 || (style===1 && lead);
    placed.push({x,y,radius});
    const shownBounds=lead ? {...bounds,min:Math.max(bounds.min,bounds.max*.81)} : bounds;
    const draw=()=>drawHeroSnowFlake({...flake,phase:lead?.30+index*.18:flake.phase,life:lead?4.5:2.5},
      age,size,style,detailed,fade*heroPerspective(pose.depth).opacity,x,y,lead?.12:.31,shownBounds);
    if(scene) scene.crystal((pose.depth*2-1)*Math.min(1.5,settings.heroFlightDepth),draw);
    else draw();
  }
}
// Preserve the established snowfall appearance after removing the burst layer.
for(let i=0;i<330;i++) heroRandom();
const heroSnowDepths=[
  {min:.32,max:.78,shade:"#d8e3f2",blur:1.4,opacity:.87},
  {min:1.16,max:2.30,shade:"#eef2f8",blur:2.4,opacity:.91},
  {min:3.90,max:6.40,shade:"#dce6f1",blur:7.2,opacity:.66,coreGlow:.18}
];
const heroSnowTextures=heroSnowDepths.map(({shade,blur,coreGlow=0})=>grainSprites.map((_,variant)=>{
  const tile=sprite(64), painter=tile.getContext("2d");
  painter.translate(32,32);
  painter.fillStyle=shade;
  painter.filter="blur("+blur+"px)";
  painter.beginPath();
  for(let i=0;i<10;i++){
    const angle=(i/10)*Math.PI*2+variant*.71;
    const radius=17+7*Math.sin(i*17.6+variant*4.7)**2;
    const x=radius*Math.cos(angle),y=radius*Math.sin(angle)*(.78+variant*.027);
    if(i===0) painter.moveTo(x,y);
    else painter.lineTo(x,y);
  }
  painter.closePath();
  painter.fill();
  if(coreGlow){
    painter.filter="none";
    const glow=painter.createRadialGradient(0,0,0,0,0,24);
    glow.addColorStop(0,"rgba(249,252,255,"+coreGlow+")");
    glow.addColorStop(1,"rgba(249,252,255,0)");
    painter.fillStyle=glow;
    painter.fillRect(-24,-24,48,48);
  }
  return tile;
}));
const heroSnowCapacity=1320;
function buildHeroSnow(depthGroup,seed){
  const random=randomGenerator(seed);
  return Array.from({length:heroSnowCapacity},(_,index)=>{
    const depth=depthGroup===0 ? 0 : index%19===7 ? 2 : 1;
    const {min,max,opacity}=heroSnowDepths[depth];
    const origin=random()*heroWidth,sizeRoll=random();
    return {birthFraction:((index*499)%heroSnowCapacity)/heroSnowCapacity,origin,depth,
      size:min+(max-min)*sizeRoll,vx:15+random()*24,vy:67+random()*70,
      alpha:(.30+random()*.54)*opacity,phase:random()*Math.PI*2,life:1.49+random()*.83,
      variant:index%grainSprites.length,brightnessRank:random()};
  });
}
const heroSnow=[buildHeroSnow(0,7403),buildHeroSnow(1,1903)];
function buildHeroFallFlakes(seed,capacity){
  const random=randomGenerator(seed);
  return Array.from({length:capacity},(_,i)=>({
    i, x:random(), size:random(), phase:random()*Math.PI*2,
    speed:random(), shape:Math.floor(random()*grainSprites.length)
  }));
}
const heroFallFlakes=[buildHeroFallFlakes(2581,32),buildHeroFallFlakes(7219,16)];
function drawHeroSnowFlake(flake,age,size,style,detailed,fade,x,y,softness,bounds){
  if(style!==0){
    drawCrystal(flake,age,size,detailed,fade,{
      painter:heroContext,x,y,softness,tumble:settings.heroTumble,sizeBounds:bounds
    });
    return;
  }
  heroContext.save();
  heroContext.globalAlpha=clamp(fade);
  if(softness>.12) heroContext.filter="blur("+softness.toFixed(2)+"px)";
  const diameter=Math.max(bounds.min,Math.min(bounds.max,size));
  heroContext.drawImage(heroSnowTextures[1][flake.shape??flake.i%grainSprites.length],
    x-diameter/2,y-diameter/2,diameter,diameter);
  heroContext.restore();
}
function drawHeroFallFlakes(time,finish){
  const count=[settings.heroFarFlakes,settings.heroNearFlakes]
    .map(value=>Math.round(value*appearance.hero.fallDensity));
  const trigger=heroLane(heroTiming.rise,0).x;
  const prefixes=["heroFarFlake","heroNearFlake"];
  for(const [layer,flakes] of heroFallFlakes.entries()){
    const prefix=prefixes[layer],bounds=heroCrystalBounds(prefix);
    const style=settings[prefix+"Style"],blur=settings[prefix+"Blur"];
    const life=layer ? 1.65 : 1.95;
    const layerCount=Math.min(count[layer],flakes.length);
    for(const flake of flakes.slice(0,layerCount)){
      const fromTrigger=Math.abs(flake.x*heroWidth-trigger)/heroWidth;
      const first=flake.i/layerCount*life+(layer ? .09 : 0)+fromTrigger*.20;
      if(time<first) continue;
      const cycle=Math.floor((time-first)/life);
      const age=time-first-cycle*life;
      const origin=(flake.x+cycle*.381966)%1;
      const sway=Math.sin(age*2+flake.phase)-Math.sin(flake.phase);
      const x=heroWidth*(.04+.92*origin)-age*(layer?10:6)+sway*(layer?5:3);
      const y=-4+age*((layer?70:57)+flake.speed*13);
      const headline=x<155 && y>21;
      const fade=(layer?.91:.69)*finish*settings.heroFlakeOpacity*
        smoothstep(0,.17,age)*(1-smoothstep(life*.78,life,age))*
        heroFallOpacity(x,y,.72)*(headline?.52:1);
      if(fade<=.002) continue;
      const size=bounds.min+(bounds.max-bounds.min)*flake.size;
      drawHeroSnowFlake({...flake,life},age,size,style,style===2,fade,x,y,blur,bounds);
    }
  }
}
function heroGrain(variant,x,y,radius,alpha,painter=heroContext){
  painter.globalAlpha=clamp(alpha);
  painter.drawImage(grainSprites[variant],x-radius,y-radius,radius*2,radius*2);
}
function heroFallOpacity(x,y,protection){
  const groundFade=1-smoothstep(heroHeight-37,heroHeight-3,y);
  // The avatar, account text and follow button dim nearby snow locally.
  const accountRow=smoothstep(111,132,y)*(1-smoothstep(161,174,y));
  const overAccount=1-smoothstep(238,259,x);
  const overFollow=smoothstep(306,319,x)*(1-smoothstep(378,388,x));
  return groundFade*(1-protection*accountRow*Math.max(overAccount,overFollow));
}
function renderHero(time){
  heroContext.clearRect(0,0,heroCanvas.width,heroCanvas.height);
  if(time<0 || time>=heroTiming.duration) return;
  heroContext.save();
  heroContext.scale(2,2);
  if(time<heroTiming.curtainEnd+.68) drawHeroPair(time);
  const snowTime=time-heroTiming.snow;
  if(snowTime>=0) drawHeroSnow(snowTime);
  heroContext.restore();
}

function drawHeroSnow(time){
  const length=heroTiming.duration-heroTiming.snow;
  const finish=1-smoothstep(length-.50,length,time);
  const emissionLength=Math.max(.40,length-.37);
  const trigger=heroLane(heroTiming.rise,0).x;
  // Falling snow keeps its authored size and opacity regardless of the trail preset.
  const grainOpacity=settings.heroSnowOpacity;
  if(layers.dust){
    // Keep particles per second steady as the snowfall duration changes.
    // Once fine grains reach the authored density limit, higher settings
    // add larger crystals through drawHeroFallFlakes instead.
    const fallDensity=Math.min(1,appearance.hero.fallDensity);
    const total=Math.min(heroSnowCapacity*2,Math.round(settings.heroSnowCount*length/3*fallDensity));
    const far=Math.round(total*settings.heroFarShare);
    const amounts=[far,total-far];
    for(const [groupIndex,particles] of heroSnow.entries()){
      const amount=amounts[groupIndex];
      for(let i=0;i<amount;i++){
        const dot=particles[i%particles.length];
        const cycle=Math.floor(i/particles.length);
        const baseBirth=((dot.birthFraction+cycle*.313)%1)*emissionLength;
        const origin=(dot.origin+cycle*113)%heroWidth;
        const opening=1-smoothstep(0,.72,baseBirth);
        const born=baseBirth+opening*Math.abs(origin-trigger)/heroWidth*.35;
        const age=time-born;
        if(age<0 || age>dot.life) continue;
        const sway=(Math.sin(age*3+dot.phase)-Math.sin(dot.phase))*3;
        const x=origin-dot.vx*.23*age+sway;
        const y=-3+dot.vy*.87*age;
        const titleArea=x<155 && y>21;
        const depthFade=1-.34*smoothstep(43,153,y);
        const alpha=finish*dot.alpha*depthFade*(titleArea?.73:1)*heroFallOpacity(x,y,.49)*
          (1-smoothstep(dot.life*.75,dot.life,age));
        const radius=dot.size*1.45;
        const midGrainGain=dot.depth===1 ? 1+.30*(1-smoothstep(76,119,y)) : 1;
        const opacityGain=dot.brightnessRank<particleHighlights.share ? 1+particleHighlights.gain : 1;
        heroContext.globalAlpha=clamp(alpha*smoothstep(0,.14,age)*midGrainGain*opacityGain*grainOpacity);
        heroContext.drawImage(heroSnowTextures[dot.depth][dot.variant],x-radius,y-radius,radius*2,radius*2);
      }
    }
  }
  if(layers.flakes) drawHeroFallFlakes(time,finish);
}


  function update(values) {
    let recalculateHero = false;
    let rebuildHeroRoute = false;
    let rebuildHeroDots = false;
    for (const [key, input] of Object.entries(values)) {
      if (!Object.hasOwn(byKey, key) || !Number.isFinite(input) || settings[key] === input) continue;
      const [, , , min, max] = byKey[key];
      settings[key] = Math.min(max, Math.max(min, input));
      recalculateHero ||= key.startsWith('hero');
      rebuildHeroRoute ||= key === 'heroTurnX' || key === 'heroRiseHeight';
      rebuildHeroDots ||= rebuildHeroRoute || ['heroRiseTime','heroFadeTime','heroSnowOverlap','heroFlightDepth'].includes(key);
    }
    if (rebuildHeroRoute) heroLaneRoutes = createHeroLaneRoutes();
    if (recalculateHero) heroTiming = getHeroTiming();
    if (rebuildHeroDots) heroPairDots = buildHeroPairDots();
  }

  function drawLink(seconds, cardTop) {
    const units = linkCanvas.width / 393;
    const canvasHeight = Math.ceil((cardTop + 1) * units);
    if (linkCanvas.height !== canvasHeight) linkCanvas.height = canvasHeight;
    linkContext.clearRect(0, 0, linkCanvas.width, linkCanvas.height);
    if (seconds < 0 || seconds >= getLinkEndTime()) return;
    const time = linkMotionTime(seconds * settings.speed);
    render(time);
    const stageHeight = H * 393 / W;
    // Keep the particle stage centered in its authored 138px region.
    const stageTop = (138 - stageHeight) / 2;
    linkContext.drawImage(canvas, 0, stageTop * units, linkCanvas.width, stageHeight * units);
    drawSnowBank(linkContext, Math.min(time, linkDuration), seconds, getSnowBankExitTiming(), cardTop, stageTop);
  }

  return {
    ready: snowBankPngReady,
    parameters: Object.fromEntries(definitions.map(([key, label, initial, min, max, step, unit]) => [
      key, { label, initial: settings[key], min, max, step, unit },
    ])),
    presets: Object.fromEntries(Object.entries(flowStyleProfiles).map(([area, profile]) => [
      area, profile.styles.map(style => ({ id: style.id, label: style.label, values: flowStyleValues(area, style) })),
    ])),
    duration(area) {
      return area === 'link' ? getLinkEndTime() : heroTiming.duration / settings.heroSpeed;
    },
    // Frames are relative to each region, so they also work in mixed-theme playback.
    inspectionFrame(key) {
      if (key === 'linkSnowEnabled') {
        const { end } = getSnowBankExitTiming();
        const exitDuration = settings.linkSnowExitEnabled ? settings.linkSnowExitDuration / settings.speed : 0;
        return { label: '积雪成形', time: Math.max(0, end - exitDuration - 1 / videoFps) };
      }
      if (['linkSnowYLong', 'linkSnowLongScale', 'linkSnowThickness'].includes(key)) {
        const exit = getSnowBankExitTiming();
        return {
          label: '积雪成形',
          time: Math.max(0, (exit.enabled ? exit.start : exit.end) - 1 / videoFps),
        };
      }
      if (key === 'linkSnowExitAdvance' || key === 'linkSnowExitDuration') {
        const exit = getSnowBankExitTiming();
        return {
          label: exit.enabled ? '积雪退场中段' : '文字链收尾',
          time: exit.enabled ? (exit.start + exit.end) / 2 : exit.end,
        };
      }
      if (key === 'heroTurnX' || key === 'heroRiseHeight') {
        return { label: '顶部雪花转向上扬', time: heroTiming.orbitEnd / settings.heroSpeed + .1 };
      }
      if (key === 'heroSnowTime') {
        return { label: '顶部降雪开始', time: heroTiming.snow / settings.heroSpeed };
      }
      if (['heroSnowCount', 'heroSnowOpacity', 'heroSnowStartOffset'].includes(key)) {
        return {
          label: '顶部降雪',
          time: Math.max(heroTiming.curtainPeak, heroTiming.snow) / settings.heroSpeed + .2,
        };
      }
      return null;
    },
    setAppearance(area, { intensity, flakeSize, fallDensity = 1 }) {
      appearance[area] = { intensity: snowIntensity[intensity], flakeSize, fallDensity };
    },
    draw(area, seconds, cardTop) {
      if (area === 'link') drawLink(seconds, cardTop);
      else renderHero(seconds * settings.heroSpeed);
    },
    update,
  };
};
