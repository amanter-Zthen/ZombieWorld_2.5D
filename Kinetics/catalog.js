/* The three keys bind ordered command families. Fire is a replacement skill. */
(() => {
'use strict';
const basic={effect:'strike',motion:'lunge',wind:5,active:13,cancel:19,duration:32,damage:24,push:10,steer:.5,distance:6};
const dash={effect:'strike',wind:2,active:19,cancel:22,duration:32,reach:27,angle:55,damage:15,push:7,steer:0};
const moves={
  rush:{...dash,pose:'rush',motion:'advance',name:'横冲'},
  slide:{...dash,pose:'slide',motion:'decelerate',name:'下铲'},
  punch:{...basic,pose:'punch',name:'直拳',reach:54,angle:46},
  kick:{...basic,pose:'kick',name:'正踢',reach:49,angle:68},
  sweep:{...basic,pose:'sweep',name:'横扫',reach:44,angle:105},
  jump:{name:'跳跃',effect:'jump'},
  slam:{...basic,pose:'slam',motion:'dive',name:'坠地震击',wind:12,active:10,cancel:38,duration:47,
    reach:116,angle:180,damage:72,push:65,steer:0,lift:44,hang:77,distance:31,tint:'#ffbb74'},
  uppercut:{...basic,pose:'uppercut',motion:'rise',name:'上勾气冲',wind:6,active:20,cancel:35,duration:44,
    contactStart:7,contactEnd:12,reach:113,angle:94,damage:60,push:25,steer:.12,lift:76,hang:108,distance:39,tint:'#7edfff'},
  ram:{...basic,pose:'kick',motion:'launch',name:'凌空飞撞',wind:5,active:19,cancel:30,duration:40,
    reach:51,angle:58,damage:52,push:82,steer:0,lift:24,hang:58,distance:112,tint:'#c8baff'},
  spray:{name:'喷火',effect:'city',native:'spray'},
  wall:{name:'旋焰横扫',effect:'city',native:'wall'},
  wing:{name:'燕翼冲焰',effect:'city',native:'wing'}
};
const families={
  dash:{name:'冲刺',kind:'body',moves:[['rush',55],['slide',45]]},
  attack:{name:'攻击',kind:'body',moves:[['punch',40],['kick',35],['sweep',25]]},
  jump:{name:'跳跃',kind:'body',moves:[['jump',100]]},
  fire:{name:'喷火',kind:'element',moves:[['spray',100]]}
};
const physical={air:true,open:96,window:72,cooldown:360};
const elemental={air:false,open:96,window:120,cooldown:360,element:true};
const routes={
  rising:{...physical,path:['dash','jump','attack'],move:'uppercut'},
  falling:{...physical,path:['jump','dash','attack'],move:'slam'},
  flying:{...physical,path:['attack','jump','dash'],move:'ram'},
  vortex:{...elemental,path:['dash','attack','fire'],move:'wall'},
  wings:{...elemental,path:['attack','dash','fire'],move:'wing'}
};
globalThis.BodyKit=BodyRegistry.compile({revision:'street-01',moves,families,routes});
})();
