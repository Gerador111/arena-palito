function shape(x,s){x.save();x.fillStyle=x.strokeStyle=s.k==='s'?'#ff4757':s.k==='b'?'#2ed573':s.c;x.lineCap=x.lineJoin='round';
 if(s.t==='l'){x.lineWidth=s.lw||16;x.beginPath();s.p.forEach(p=>x.lineTo(...p));if(s.f)x.fill();x.stroke()}
 else{x.translate(s.x,s.y);x.rotate(s.a);x.beginPath();
  if(s.t==='c')x.arc(0,0,s.w/2,0,7);else x.roundRect(-s.w/2,-s.h/2,s.w,s.h,8);x.fill();
  if(s.k==='s'){x.beginPath();for(let i=-s.w/2;i<s.w/2-5;i+=24){x.moveTo(i,-s.h/2);x.lineTo(i+12,-s.h/2-16);x.lineTo(i+24,-s.h/2)}x.fill()}
  if(s.k==='b'){x.fillStyle='#000';x.font='bold 24px system-ui';x.textAlign='center';x.fillText('⏫',0,8)}}
 x.restore()}
