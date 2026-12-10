/* RPG symbols: render original pictographs as theme artwork, without changing stored values. */
(() => {
  "use strict";
  const paths = {
    menu:'<path d="M4 5h16M4 12h16M4 19h16"/>',
    home:'<path d="m2 11 10-8 10 8M5 10v11h14V10M9 21v-7h6v7"/>',
    book:'<path d="M12 5c-3-3-7-3-10-2v15c4-1 7 0 10 3 3-3 6-4 10-3V3c-3-1-7-1-10 2zm0 0v16M5 7l4 1m6 0 4-1M5 11l4 1m6 0 4-1"/>',
    headphones:'<path d="M3 13v-2a9 9 0 0 1 18 0v2M3 13h3a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm18 0h-3a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/>',
    ear:'<path d="M6 10a6 6 0 1 1 10 4c-3 2-2 7-5 7-2 0-3-2-3-4m1-7a3 3 0 1 1 5 2c-2 1-3 2-3 4"/>',
    talk:'<path d="M3 20v-4l-1-3 3-2a7 7 0 1 1 12 6v4H3m15-11 3-2m-2 5h4m-5 3 3 2"/>',
    chat:'<path d="M3 4h18v12H10l-5 5v-5H3zM7 8h10M7 12h7"/>',
    quill:'<path d="M3 21 19 5M7 17C5 8 11 2 22 2c0 11-6 17-15 15zm3-4 8-1m-4-3 1-5M2 22h8"/>',
    puzzle:'<path d="M3 3h7v3a2 2 0 1 0 4 0V3h7v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3z"/>',
    brain:'<path d="M12 5C9 1 4 4 5 8 0 9 2 16 6 16c-1 5 5 7 6 3 1 4 7 2 6-3 4 0 6-7 1-8 1-4-4-7-7-3zm0 0v14M5 8l3 2m-2 6 3-2m10-6-3 2m2 6-3-2"/>',
    balloon:'<path d="M12 2a7 7 0 0 1 7 7c0 5-4 8-7 9-3-1-7-4-7-9a7 7 0 0 1 7-7zm0 16-2 2h4zm0 2 1 2"/>',
    rain:'<path d="M6 15a4 4 0 1 1 1-8 6 6 0 0 1 11 2 3 3 0 1 1 1 6zM7 18l-1 3m6-3-1 3m6-3-1 3"/>',
    bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7z" fill="currentColor"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m14 14 7 7"/>',
    plus:'<path d="M12 4v16M4 12h16"/>',
    rocket:'<path d="M8 16 5 19l-2 2 2-6 3-2m0 3c-1-8 5-13 13-13 0 8-5 14-13 13zm0 0 3 5 3-6"/><circle cx="15" cy="9" r="2"/>',
    back:'<path d="m13 4-8 8 8 8M5 12h15"/>',
    trophy:'<path d="M7 3h10v8a5 5 0 0 1-10 0zm0 2H3v3a5 5 0 0 0 5 5m9-8h4v3a5 5 0 0 1-5 5m-4 3v5m-5 0h10"/>',
    check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
    cross:'<path d="m6 6 12 12M18 6 6 18" stroke-width="3"/>',
    play:'<path d="m7 4 15 8-15 8z" fill="currentColor"/>',
    target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/>',
    game:'<path d="M8 6h8c4 0 5 4 6 9s-2 6-5 3l-2-2H9l-2 2c-3 3-6 2-5-3s2-9 6-9zm-2 5v5m-2-3h5m8-2h.1m3 3h.1"/>',
    medal:'<path d="m7 2 5 6 5-6M5 2h14M12 8v2"/><circle cx="12" cy="16" r="6"/><path d="m12 12 1 3 3 .2-2.5 2 .8 3-2.3-1.8-2.3 1.8.8-3L8 15.2l3-.2z" fill="currentColor" stroke="none"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    people:'<circle cx="9" cy="7" r="4"/><path d="M1 21v-3a8 8 0 0 1 16 0v3M16 3a4 4 0 0 1 0 8m2 3a7 7 0 0 1 5 7"/>',
    crown:'<path d="m2 6 5 5 5-8 5 8 5-5-2 13H4zM4 22h16" fill="currentColor" fill-opacity=".28"/>',
    heart:'<path d="M12 21 3.8 13A5.7 5.7 0 0 1 12 5a5.7 5.7 0 0 1 8.2 8z" fill="currentColor" stroke="#6d2330" stroke-width="1.2"/><path d="M5 8q1-3 4-2" stroke="#fff" opacity=".7"/>',
    'heart-empty':'<path d="M12 21 3.8 13A5.7 5.7 0 0 1 12 5a5.7 5.7 0 0 1 8.2 8z" fill="currentColor" fill-opacity=".25"/>',
    clock:'<circle cx="12" cy="14" r="8"/><path d="M12 6V2m-3 0h6m4 4 2-2m-9 4v6l4 2"/>',
    warning:'<path d="M12 3 2 21h20z" fill="currentColor" fill-opacity=".18"/><path d="M12 9v5m0 3v.5" stroke-width="2.5"/>',
    map:'<path d="m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3zm7-3v17m6-14v17M5 12l3 2m5-5 3 2m1-3 2-2"/>',
    storm:'<path d="M6 13a4 4 0 1 1 1-8 6 6 0 0 1 11 2 3 3 0 1 1 1 6zM12 13l-4 5h5l-2 4 6-7h-5z"/>',
    gift:'<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M2 6h20v4H2zm10 0v15M12 6C5 7 4 0 9 2l3 4c7 1 8-6 3-4z"/>',
    fire:'<path d="M12 2c3 6-1 7 4 9 1-2 1-3 1-5 6 5 6 11 1 15-4 3-11 1-13-3-2-4 1-8 4-11 0 3 0 5 2 6 2-3 3-6 1-11z" fill="currentColor" fill-opacity=".45"/>',
    spark:'<path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z" fill="currentColor" fill-opacity=".4"/>',
    celebration:'<path d="m3 21 4-13 9 9zM7 8l9 9M15 8l4-6m0 10 3-1M11 4l-1-2M17 6l2 1m1 12 2 1"/>',
    strength:'<path d="M3 19c2-3 1-8 4-10l3-4 4 1 1 4-3 2-2-1-1 5c4-4 8-3 11 0v4c-5 3-12 3-17-1z"/>',
    broken:'<path d="M12 21 4 13A6 6 0 0 1 12 5a6 6 0 0 1 8 8zM13 4l-4 7 5 2-4 6" fill="currentColor" fill-opacity=".22"/>',
    repeat:'<path d="M4 8a8 8 0 0 1 14-3l3 3m0-5v5h-5M20 16a8 8 0 0 1-14 3l-3-3m0 5v-5h5"/>',
    gem:'<path d="m12 2 9 7-9 13L3 9zm-9 7h18M8 9l4 13 4-13-4-7z" fill="currentColor" fill-opacity=".35"/>',
    lock:'<rect x="5" y="10" width="14" height="12" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v3"/><circle cx="12" cy="15" r="1" fill="currentColor"/>',
    star:'<path d="m12 2 3.1 6.4 7 .9-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-.9z" fill="currentColor" stroke="#94611d" stroke-width=".8"/>',
    clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M8 11h8m-8 4h8m-8 4h5"/>',
    leaf:'<path d="M3 21c1-8 5-11 12-14M7 15C1 6 12 3 21 3c0 9-5 16-14 12z" fill="currentColor" fill-opacity=".24"/>',
    mic:'<rect x="8" y="2" width="8" height="14" rx="4"/><path d="M5 11v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/>',
    next:'<path d="M4 12h15m-7-8 8 8-8 8"/>',
    flag:'<path d="M5 22V2m0 1h15l-4 5 4 5H5"/>',
    record:'<circle cx="12" cy="12" r="8" fill="currentColor"/>',
    bulb:'<path d="M9 18h6m-5 4h4M8 16v-2a7 7 0 1 1 8 0v2zM12 1v1"/>',
    paw:'<circle cx="5" cy="7" r="2.5"/><circle cx="10" cy="4" r="2.5"/><circle cx="15" cy="4" r="2.5"/><circle cx="20" cy="7" r="2.5"/><path d="M5 17c0-4 4-7 7-7s7 3 7 7c0 5-5 3-7 3s-7 2-7-3z" fill="currentColor" fill-opacity=".4"/>',
    apple:'<path d="M12 7c-8-6-13 4-7 12 2 4 5 3 7 2 2 1 5 2 7-2 6-8 1-18-7-12zm0 0V3m0 3c2-4 4-4 7-4-1 3-3 4-7 4z"/>',
    palette:'<path d="M12 2a10 10 0 1 0 0 20c4 0 4-4 1-5-2-1-1-3 2-3h4c4 0 4-5 1-8-2-3-5-4-8-4z"/><circle cx="6" cy="10" r="1"/><circle cx="10" cy="6" r="1"/><circle cx="15" cy="6" r="1"/>',
    numbers:'<path d="M8 3 5 21M19 3l-3 18M3 9h19M2 15h19"/>',
    hand:'<path d="M7 12V5a2 2 0 0 1 4 0v5-7a2 2 0 0 1 4 0v7-5a2 2 0 0 1 4 0v9c0 6-3 8-7 8-3 0-5-2-7-6l-2-4a2 2 0 0 1 4-1z"/>',
    bag:'<rect x="4" y="7" width="16" height="15" rx="4"/><path d="M8 7V5a4 4 0 0 1 8 0v2m-9 7h10v5H7z"/>',
    tree:'<path d="m12 2-7 10h3l-5 6h7v4h4v-4h7l-5-6h3z" fill="currentColor" fill-opacity=".3"/>',
    bread:'<path d="M3 10a8 8 0 0 1 8-7h2a8 8 0 0 1 8 7v10H3zm4 2 3-3m3 3 3-3"/>',
    school:'<path d="M3 22V9l9-7 9 7v13zM9 22v-6h6v6M7 11h2m6 0h2M12 2v-1"/><circle cx="12" cy="9" r="2"/>',
    city:'<path d="M2 22V9h6V3h8v9h6v10zM11 7h2m-2 4h2m-2 4h2M5 13v2m14 1v2"/>',
    food:'<path d="M2 12h20a10 10 0 0 1-20 0zm5 9h10M7 8c-3-3 3-3 0-6m5 6c-3-3 3-3 0-6m5 6c-3-3 3-3 0-6"/>',
    train:'<rect x="5" y="2" width="14" height="17" rx="3"/><path d="M5 12h14M12 3v9M8 19l-3 3m11-3 3 3M8 15h1m6 0h1"/>',
    computer:'<rect x="3" y="3" width="18" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
    run:'<circle cx="15" cy="4" r="2"/><path d="m9 10 4-3 4 5h5M13 7l-3 8 5 3-2 4m-3-7-5 4H2"/>',
    smile:'<circle cx="12" cy="12" r="10"/><path d="M7 14a5 5 0 0 0 10 0M8 8h.1m8 0h.1"/>',
    ball:'<circle cx="12" cy="12" r="10"/><path d="m12 7 5 4-2 6H9l-2-6zm0 0V2m5 9 5-2m-7 8 3 3m-9-3-3 3m1-9L2 9"/>',
    turtle:'<path d="M4 14a8 8 0 0 1 16 0H4zm1 0-2 4m6-4-1 4m7-4 1 4m4-4 2 4M4 14l-3-2m19 2 3-3M8 8l4 6 4-6"/>',
    trash:'<path d="M4 6h16M8 6V3h8v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>'
  };
  const symbols = {
    "☰":"menu","🏠":"home","📖":"book","🎧":"headphones","👂":"ear","🗣":"talk","💬":"chat","✍":"quill","🧩":"puzzle","🧠":"brain","🎈":"balloon","🌧":"rain","⚡":"bolt","🔍":"search","➕":"plus","🚀":"rocket","⬅":"back","🏆":"trophy","✔":"check","✖":"cross","▶":"play","🎯":"target","🎮":"game","🏅":"medal","🔈":"sound","🔊":"sound","👥":"people","👑":"crown","❤":"heart","🤍":"heart-empty","⏱":"clock","⚠":"warning","🗺":"map","⛈":"storm","🎁":"gift","🔥":"fire","✨":"spark","🎉":"celebration","💪":"strength","💔":"broken","🔁":"repeat","🟢":"green","🟡":"yellow","🔴":"red","🔒":"lock","⭐":"star","📋":"clipboard","🌱":"leaf","💯":"target","🌟":"star","🥉":"medal","🥈":"medal","🥇":"medal","✅":"check","🐢":"turtle","🎤":"mic","➡":"next","🏁":"flag","🏳":"flag","⏺":"record","💡":"bulb","↩":"back","🐾":"paw","🍎":"apple","🎨":"palette","🔢":"numbers","🖐":"hand","🎒":"bag","👨‍👩‍👧":"people","🌳":"tree","🍞":"bread","🧑‍🏫":"school","🏙":"city","🌦":"rain","🍜":"food","🚆":"train","💻":"computer","🏃":"run","😀":"smile","⚽":"ball","🦒":"giraffe","🗑":"trash","❌":"cross","✕":"cross"
  };
  // Distinct heraldic animal portraits keep each saved avatar recognizable.
  const animals = {
    "🦊":["fox","#d77b37","#fff1d4"],"🐼":["panda","#e6e2d4","#343b49"],"🐯":["tiger","#df9b36","#553425"],"🐸":["frog","#68a85a","#d8ecad"],
    "🐵":["monkey","#9b6849","#f3cf9a"],"🐰":["rabbit","#c7b8d2","#fff0e6"],"🐨":["koala","#8796a5","#dce0df"],"🦁":["lion","#c58635","#f5d391"],
    "🐧":["penguin","#314b62","#f4f0db"],"🦄":["unicorn","#f5eee2","#c993cc"],"🐙":["octopus","#bd6b9e","#f5cbdc"],"🐲":["dragon","#418f4e","#e2c257"],
    "🐶":["dog","#a46a43","#f4d1a0"],"🐱":["cat","#ca9b59","#f5e0ae"],"🐻":["bear","#875738","#e5c18e"],"🦖":["dino","#529581","#d3dca4"],"🦉":["owl","#97633e","#f6dba5"],"🦒":["giraffe","#d6a64f","#8b5b30"]
  };
  function animal(key) {
    const [type,c,a]=animals[key];
    const eyes='<circle cx="9" cy="12" r="1.25" fill="#192934" stroke="none"/><circle cx="15" cy="12" r="1.25" fill="#192934" stroke="none"/>';
    let face='<ellipse cx="12" cy="13" rx="8" ry="7.3" fill="'+c+'"/>';
    let ears='<circle cx="5.5" cy="6.5" r="3" fill="'+c+'"/><circle cx="18.5" cy="6.5" r="3" fill="'+c+'"/>';
    let mark='<ellipse cx="12" cy="16" rx="4.5" ry="2.8" fill="'+a+'" stroke="none"/><path d="m10.8 15 1.2 1 1.2-1" fill="none"/>';
    if(["fox","cat","tiger","owl","dragon","unicorn"].includes(type)) ears='<path d="M4 12 3 3l7 5m10 4 1-9-7 5" fill="'+c+'"/>';
    if(type==="rabbit") ears='<ellipse cx="8" cy="5" rx="2.2" ry="4.5" fill="'+c+'"/><ellipse cx="16" cy="5" rx="2.2" ry="4.5" fill="'+c+'"/>';
    if(type==="frog") ears='<circle cx="7" cy="7" r="4" fill="'+c+'"/><circle cx="17" cy="7" r="4" fill="'+c+'"/>';
    if(type==="dog") ears='<path d="M6 6 2 8v8l4-2m12-8 4 2v8l-4-2" fill="'+a+'"/>';
    if(type==="lion") ears='<path d="m12 2 3 2 4-1 1 4 3 4-2 4 1 4-5 1-5 3-5-3-5-1 1-4-2-4 3-4 1-4 4 1z" fill="'+c+'"/>',face='<ellipse cx="12" cy="13" rx="7" ry="7" fill="'+a+'"/>';
    if(type==="panda") mark='<ellipse cx="9" cy="12" rx="2.8" ry="3.2" fill="'+a+'"/><ellipse cx="15" cy="12" rx="2.8" ry="3.2" fill="'+a+'"/><path d="m10 16 2 2 2-2"/>',ears=ears.replaceAll(c,a);
    if(type==="tiger") mark+='<path d="m7 7 2 3m3-4v3m5-2-2 3M5 15l3 1m11-1-3 1" stroke="'+a+'"/>';
    if(type==="monkey") mark='<path d="M12 10c-5-5-9 3-5 6 0 6 10 6 10 0 4-3 0-11-5-6z" fill="'+a+'"/><path d="M10 17h4"/>';
    if(type==="penguin") ears='',face='<ellipse cx="12" cy="13" rx="9" ry="10" fill="'+c+'"/><path d="M12 7c-9-5-12 13 0 13S21 2 12 7z" fill="'+a+'"/>',mark='<path d="m9 15 3 3 3-3z" fill="#e8aa4e"/>';
    if(type==="owl") mark='<circle cx="8.5" cy="12" r="4" fill="'+a+'"/><circle cx="15.5" cy="12" r="4" fill="'+a+'"/><path d="m10 16 2 3 2-3z" fill="#e6ac40"/>';
    if(type==="dragon") mark='<path d="m5 8 2-6 3 5m4 0 3-5 2 6M6 16l3 4 3-2 3 2 3-4" fill="'+a+'"/><path d="M7 10l4 1m6-1-4 1M10 16h4"/>';
    if(type==="unicorn") mark='<path d="m10 8 2-7 3 7" fill="#e6b959"/><path d="M9 17h6" stroke="'+a+'"/>';
    if(type==="octopus") ears='',face='<path d="M4 11a8 8 0 1 1 16 0v5c0 7-4 6-4 2 0 6-4 6-4 0 0 6-4 6-4 0 0 4-4 5-4-2z" fill="'+c+'"/>',mark='<path d="M10 16q2 2 4 0"/>';
    if(type==="dino") ears='<path d="m5 8-2-5 6 3 3-5 3 5 5-3-1 6" fill="'+a+'"/>';
    if(type==="giraffe") ears='<path d="M6 7 4 3l4 1 1 4m6 0 1-4 4-1-2 4" fill="'+c+'"/><path d="M9 5V2m6 3V2" stroke="'+a+'"/>';
    if(type==="koala") mark='<ellipse cx="12" cy="15" rx="2" ry="3" fill="#343b49"/>';
    return '<g stroke="#684a30" stroke-width=".9">'+ears+face+mark+eyes+'</g>';
  }
  const pattern=/(?:\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?)*|[↩✕☰])/gu;
  const ns="http://www.w3.org/2000/svg";
  function icon(raw) {
    const key=raw.replace(/[\uFE0F\uFE0E]/g,""), av=animals[key], kind=av?"avatar":symbols[key];
    if(!kind)return null;
    const body=av?animal(key):paths[kind]||paths.gem;
    const wrap=document.createElement("span");
    wrap.className="rpg-symbol";wrap.dataset.kind=kind;
    const original=document.createElement("span");original.className="rpg-original";original.textContent=raw;
    const svg=document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.8");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");svg.setAttribute("aria-hidden","true");svg.setAttribute("focusable","false");
    svg.innerHTML=body;
    wrap.append(original,svg);return wrap;
  }
  const excluded=".rpg-symbol,script,style,textarea,input,select,option,[contenteditable],.pname,#heard,.passage,.prompt,.th,.tile,.slot";
  function convert(node) {
    if(node.nodeType!==Node.TEXT_NODE||!node.parentElement||node.parentElement.closest(excluded))return;
    const value=node.data;
    pattern.lastIndex=0;
    const matches=[...value.matchAll(pattern)];
    if(!matches.length)return;
    const frag=document.createDocumentFragment();let last=0,changed=false;
    for(const match of matches) {
      const item=icon(match[0]);if(!item)continue;
      if(match.index>last)frag.append(document.createTextNode(value.slice(last,match.index)));
      frag.append(item);last=match.index+match[0].length;changed=true;
    }
    if(!changed)return;
    if(last<value.length)frag.append(document.createTextNode(value.slice(last)));
    node.replaceWith(frag);
  }
  function scan(root) {
    if(root.nodeType===Node.TEXT_NODE){convert(root);return;}
    if(root.nodeType!==Node.ELEMENT_NODE||root.closest(excluded))return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(convert);
  }
  scan(document.body);
  const observer=new MutationObserver(records=>{
    for(const record of records){
      if(record.type==="characterData")convert(record.target);
      else for(const node of record.addedNodes)scan(node);
    }
  });
  observer.observe(document.body,{childList:true,subtree:true,characterData:true});
})();
