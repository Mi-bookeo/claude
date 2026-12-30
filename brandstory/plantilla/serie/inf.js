const INK='#f1e9da',OC='#c8952b',PA='#100f0e',RE='#e0604a',GY='#a59c8d';
const TS=[...EP.TS,EP.DUR];window.DUR=EP.DUR;
{const x=n.getContext('2d'),d=x.createImageData(1080,1920);for(let i=0;i<d.data.length;i+=4){const v=rnd(i)*17;d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);x.strokeStyle='rgba(255,235,200,.045)';for(let i=0;i<260;i++){x.beginPath();const a=rnd(i)*1080,b=rnd(i+400)*1920;x.moveTo(a,b);x.quadraticCurveTo(a+rnd(i+9)*40-20,b+20,a+rnd(i+7)*60-30,b+rnd(i+5)*50);x.stroke()}}
const IM={};const load=(k,u)=>new Promise(r=>{const i=new Image();i.onload=()=>{IM[k]=[u,i.width/i.height,i];r()};i.src=u});
const DEF=`<defs><radialGradient id=bgk cx=.5 cy=.46 r=.75><stop offset=0 stop-color=#26221e /><stop offset=.55 stop-color=#141210 /><stop offset=1 stop-color=#080807 /></radialGradient><linearGradient id=ft x1=0 y1=0 x2=0 y2=1><stop offset=0 stop-color=#141210 stop-opacity=0 /><stop offset=.16 stop-color=#12100f /><stop offset=1 stop-color=#0a0909 /></linearGradient><filter id=bw color-interpolation-filters=sRGB x=-10% y=-10% width=125% height=125%><feColorMatrix type=matrix values=".34 .55 .15 0 0 .34 .54 .15 0 0 .33 .52 .14 0 0 0 0 0 1 0" result=g /><feComponentTransfer in=g result=q><feFuncR type=linear slope=1.35 intercept=-.10 /><feFuncG type=linear slope=1.34 intercept=-.10 /><feFuncB type=linear slope=1.30 intercept=-.10 /></feComponentTransfer><feDropShadow in=q dx=0 dy=0 stdDeviation=9 flood-color=#f3d9a6 flood-opacity=.26 /></filter><filter id=ds x=-10% y=-10% width=125% height=125%><feDropShadow dx=8 dy=14 stdDeviation=12 flood-color=#2a1c08 flood-opacity=.42 /></filter>
<filter id=bwk color-interpolation-filters=sRGB x=-10% y=-10% width=125% height=125%><feColorMatrix type=matrix values=".34 .55 .15 0 0 .34 .54 .15 0 0 .33 .52 .14 0 0 0 0 0 1 0" result=g /><feComponentTransfer in=g result=q><feFuncR type=gamma exponent=.62 amplitude=1.25 /><feFuncG type=gamma exponent=.62 amplitude=1.24 /><feFuncB type=gamma exponent=.62 amplitude=1.2 /></feComponentTransfer><feDropShadow in=q dx=0 dy=0 stdDeviation=9 flood-color=#f3d9a6 flood-opacity=.26 /></filter>
<pattern id=gr width=60 height=60 patternUnits=userSpaceOnUse><path d="M60 0H0V60" fill=none stroke=#d8c9a8 stroke-opacity=.09 stroke-width=1.5 /></pattern></defs>`;
const img=(k,cx,cy,h,rot=0,f='bw',o=1)=>{const w=h*IM[k][1];return G(cx,cy,rot,1,`<image href="${IM[k][0]}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" opacity="${o}" ${f?`filter="url(#${f})"`:''} />`)};
const print=(k,cx,cy,h,rot,f='bw')=>{const w=h*IM[k][1];return G(cx,cy,rot,1,`<g filter="url(#ds)">${R(-w/2-16,-h/2-16,w+32,h+32,'#f6f1e6')}</g><g>${`<image href="${IM[k][0]}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" style="filter:grayscale(1) contrast(1.12) sepia(.12)" />`}</g>`)};
const e3=k=>1-Math.pow(1-k,3),sm=k=>k*k*(3-2*k);
// texto que se revela tras una máscara
let id=0;const ln=(s,x,y,z,g,a,f='NW',col=INK,anc='start',ls=0)=>{const p=e3(pr(g,a,a+.6));if(p<=0)return'';const i='m'+(id++);return `<clipPath id=${i}><rect x=0 y=${y-z*1.05} width=1080 height=${z*1.38} /></clipPath><g clip-path="url(#${i})">${T(s,x,y+(1-p)*z*1.3,z,col,f,`text-anchor="${anc}" letter-spacing="${ls}"`)}</g>`};
const mo=(s,x,y,g,a,col=GY,z=30,anc='start')=>{const c=Math.floor(clamp((g-a)/.5)*s.length);return c?T(s.slice(0,c),x,y,z,col,'MO',`text-anchor="${anc}" letter-spacing=1`):''};
const st=(d,L,g,a,dur=.6,col=RE,w=6,ex='')=>{const p=sm(pr(g,a,a+dur));return p<=0?'':`<path d="${d}" fill=none stroke="${col}" stroke-width="${w}" stroke-linecap=round stroke-dasharray="${L}" stroke-dashoffset="${L*(1-p)}" ${ex}/>`.replace('/>',' />')};
const hl=(x,y,w,h,g,a)=>{const p=sm(pr(g,a,a+.45));return p<=0?'':`<rect x="${x}" y="${y}" width="${w*p}" height="${h}" fill="${OC}" opacity=.55 transform="rotate(-.6 ${x} ${y})" />`};
const zoom=(k,a,b,cx,cy,c)=>{const z=lerp(a,b,k);return `<g transform="translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})">${c}</g>`};
const yr=(s,g)=>{return ln(s,80,430,250,g,.05,'NW',INK,'start',-6)+st('M84 480H996',912,g,.25,.7,INK,3)};

const w0=(i,q)=>{const x=EP.W.find(x=>x[1]==i&&x[0].toLowerCase().includes(q));if(!x)throw Error('palabra '+i+' '+q);return x[2]-TS[i]};
const Y=(s,g,a=.05)=>ln(s,80,455,250,g,a,'NW',INK,'start',-6)+st('M84 505H996',912,g,a+.2,.7,INK,3);
const pop=(g,a)=>{const p=pr(g,a,a+.35);return p<=0?0:1+Math.sin(p*Math.PI)*.12*(1-p)-(1-e3(p))*.5};
const ph=(k,cx,cy,w,rot,css)=>{const h=w/IM[k][1];return G(cx,cy,rot,1,`<g filter="url(#ds)">${R(-w/2-18,-h/2-18,w+36,h+36,'#e9e1d0')}</g><image href="${IM[k][0]}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" style="filter:${css}" />`)};
const caps=t=>{let c=null;for(const x of EP.C)if(t>=x[0][2]-.06)c=x;if(!c||t>c[c.length-1][3]+.55)return'';const last=c[c.length-1];
 const s=c.map(x=>`<tspan fill="${t>=x[2]-.04&&t<x[3]+.02?'#f0b440':INK}">${x[0]}</tspan>`).join(' ');const p=e3(pr(t,c[0][2]-.06,c[0][2]+.12));
 const L=c.map(x=>x[0]).join(' ').length,z=Math.min(70,940/(L*.5));
 return `<g opacity=${p}><text x=540 y=${1432+(1-p)*16} font-family=NW font-size=${z} text-anchor=middle stroke=#0a0908 stroke-width=14 stroke-linejoin=round paint-order=stroke xml:space=preserve>${s}</text></g>`};

const GO='#f0b440';
const stamp=(s,x,y,rot,p,z=66,col='#c23b26',bg='#e9e1d0')=>{if(!p)return'';const w=s.length*z*.62+70;return G(x,y,rot,p,`<rect x=${-w/2} y=${-z*1.15} width=${w} height=${z*2.1} fill=${bg} fill-opacity=.93 stroke=${col} stroke-width=10 />`+T(s,0,z*.32,z,col,'MO','text-anchor=middle letter-spacing=1'))};
const cut=(k,cx,cy,h,rot=0,z=1,css='drop-shadow(12px 20px 16px rgba(0,0,0,.55))')=>{const w=h*IM[k][1];return G(cx,cy,rot,z,`<image href="${IM[k][0]}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" style="filter:${css}" />`)};
const PH='saturate(.8) contrast(1.06)';
const grid=()=>R(0,-70,1080,1920,'url(#gr)');
const bubble=(s,x,y,rot,b,w=430)=>b?G(x,y,rot,b,`<path d="M${-w/2} -75H${w/2}a24 24 0 0 1 24 24V45a24 24 0 0 1 -24 24H-90L-140 118V69H${-w/2}a24 24 0 0 1 -24 -24V-51a24 24 0 0 1 24 -24Z" fill=#f1e9da />`+T(s,0,20,60,'#141210','NWi','text-anchor=middle')):'';
const T2=(a,b,g,t1=0,t2=.2,z1=130,z2=130,c2=GO)=>ln(a,80,330,z1,g,t1)+ln(b,80,480,z2,g,t2,'NWi',c2);
const block=(x=140,y=640,w=800,h=640)=>R(x,y,w,h,OC,0,'opacity=.94');
const logoS=(i,g,d)=>{const k=g/d,w=900,h=w/IM.logo[1],p=sm(pr(g,.15,.95)),f=w0(i,'síguenos'),b=pop(g,f),pu=1+.035*Math.max(0,Math.sin((g-f)*5.2))*(g>f+.4?1:0);
 return `<clipPath id=lgc><rect x=${540-w/2} y=600 width=${w*p} height=${h+20} /></clipPath><radialGradient id=glw><stop offset=0 stop-color=#ffcb06 stop-opacity=.17 /><stop offset=1 stop-color=#ffcb06 stop-opacity=0 /></radialGradient><ellipse cx=540 cy=730 rx=640 ry=420 fill=url(#glw) opacity=${p} />`+zoom(k,.97,1.03,540,730,`<g clip-path="url(#lgc)"><image href="${IM.logo[0]}" x="${540-w/2}" y=610 width=${w} height="${h}" /></g>`)+(b?G(540,1080,0,b*pu,`<rect x=-330 y=-62 width=660 height=124 rx=62 fill=#ffcb06 />`+T('Suscríbete y síguenos',0,20,60,'#141210','NW','text-anchor=middle')):'')+mo('MÁS HISTORIAS DE MARCAS',540,1225,g,w0(i,'historias')-.3,INK,38,'middle')};
// foto enmarcada con encuadre: fx,fy = centro (0-1), z = ampliación sobre el ajuste mínimo
const fr=(k,cx,cy,w,h,rot=0,fx=.5,fy=.5,z=1,css='contrast(1.06)')=>{const a=IM[k][1],W=Math.max(w,h*a)*z,H=W/a,x=clamp((W*fx-w/2)/(W-w||1))*(w-W)-w/2,y=clamp((H*fy-h/2)/(H-h||1))*(h-H)-h/2,i='f'+(id++);return G(cx,cy,rot,1,`<g filter="url(#ds)">${R(-w/2-18,-h/2-18,w+36,h+36,'#e9e1d0')}</g><clipPath id=${i}><rect x=${-w/2} y=${-h/2} width=${w} height=${h} /></clipPath><g clip-path="url(#${i})"><image href="${IM[k][0]}" x="${x}" y="${y}" width="${W}" height="${H}" style="filter:${css}" /></g>`)};
const blk=(c,x=140,y=650,w=800,h=620)=>R(x,y,w,h,c);
const op=(o,c)=>o<=0?'':`<g opacity=${Math.min(1,o)}>${c}</g>`;
const say=(s,g,a=.7,y=1350)=>mo(s,540,y,g,a,GY,26,'middle');
const T3=(a,b,c,g,t1,t2,t3,z=118)=>ln(a,80,270,z,g,t1)+ln(b,80,395,z,g,t2)+ln(c,80,530,z*1.1,g,t3,'NWi',GO);
const NS=EP.TS.length;
window.seek=t=>{id=0;let i=0;while(i<NS-1&&t>=TS[i+1]-1e-6)i++;const g=t-TS[i],d=TS[i+1]-TS[i];let o=i==NS-1?logoS(i,g,d):S(i,g,d);
 if(i>0){const p=pr(g,0,.3);if(p<1){id=500;const dd=TS[i]-TS[i-1];o+=`<g transform="translate(${-1130*e3(p)} 0)"><rect x=0 y=-70 width=1080 height=1920 fill=url(#bgk) filter="url(#ds)" />${S(i-1,dd,dd)}</g>`}}
 document.getElementById('s').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width=1080 height=1920>${DEF}${R(0,0,1080,1920,'url(#bgk)')}<g transform="translate(0 70)">${o}${caps(t)}</g></svg>`;};

window.cover=()=>{document.getElementById('s').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width=1080 height=1920>${DEF}${R(0,0,1080,1920,'url(#bgk)')}${COVER()}</svg>`};
const fit=(s,f,w,mx)=>Math.min(mx,w/tw(s,f,1));
const cov=(a,b,c,col,art,cy=0)=>{const z1=fit(a,'NW',920,170),z2=fit(b,'AN',930,330),y1=95+z1*.8,y2=y1+z2*1.17+38,y3=y2+100;return R(70,y3+48,940,1700-y3-48,col)+art+T(a,80,y1,z1,INK,'NW')+T(b,76,y2,z2,'#ffcb06','AN')+T(c,80,y3,fit(c,'NWi',920,86),INK,'NWi')+`<image href="${IM.logo[0]}" x=315 y=1735 width=450 height=${450/IM.logo[1]} />`};
const START=L=>{window.ready=Promise.all([...['NW','NWi','MO','AN'].map(f=>document.fonts.load(`50px ${f}`,'aÑ')),load('logo','../ep01/logo.png'),...Object.entries(L).map(([k,u])=>load(k,u))])};
// titular de dos líneas con tamaño automático
const TT=(a,b,g,t1=.05,t2=.4)=>T2(a,b,g,t1,t2,fit(a,'NW',920,150),fit(b,'NWi',920,b.length<9?165:150));
const chip=(s,x,y,p,col=INK,z=64)=>p?G(x,y,0,p,`<rect x=${-s.length*z*.31-34} y=${-z*.95} width=${s.length*z*.62+68} height=${z*1.9} fill=#141210 fill-opacity=.9 stroke=${col} stroke-width=5 />`+T(s,0,z*.34,z,col,'MO','text-anchor=middle')):'';
