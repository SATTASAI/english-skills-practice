/* Raster-only fantasy item artwork; preserves saved avatar values and accessible text. */
(() => {
  "use strict";
  const symbols = {
    "☰":"menu","🏫":"school","🏠":"home","📖":"book","🎧":"headphones","👂":"ear","🗣":"talk","💬":"chat","✍":"quill","🧩":"puzzle","🧠":"brain","🎈":"balloon","🌧":"rain","⚡":"bolt","🔍":"search","➕":"plus","🚀":"rocket","⬅":"back","🏆":"trophy","✔":"check","✖":"cross","▶":"play","🎯":"target","🎮":"game","🏅":"medal","🔈":"sound","🔊":"sound","👥":"people","👑":"crown","❤":"heart","🤍":"heart-empty","⏱":"clock","⚠":"warning","🗺":"map","⛈":"storm","🎁":"gift","🔥":"fire","✨":"spark","🎉":"celebration","💪":"strength","💔":"broken","🔁":"repeat","🟢":"green","🟡":"yellow","🔴":"red","🔒":"lock","⭐":"star","📋":"clipboard","🌱":"leaf","💯":"target","🌟":"star","🥉":"medal","🥈":"medal","🥇":"medal","✅":"check","🐢":"turtle","🎤":"mic","➡":"next","🏁":"flag","🏳":"flag","⏺":"record","💡":"bulb","↩":"back","🐾":"paw","🍎":"apple","🎨":"palette","🔢":"numbers","🖐":"hand","🎒":"bag","👨‍👩‍👧":"people","🌳":"tree","🍞":"bread","🧑‍🏫":"school","🏙":"city","🌦":"rain","🍜":"food","🚆":"train","💻":"computer","🏃":"run","😀":"smile","⚽":"ball","🦒":"giraffe","🗑":"trash","❌":"cross","✕":"cross"
  };
  // Distinct heraldic animal portraits keep each saved avatar recognizable.
  const animals = {
    "🦊":["fox","#d77b37","#fff1d4"],"🐼":["panda","#e6e2d4","#343b49"],"🐯":["tiger","#df9b36","#553425"],"🐸":["frog","#68a85a","#d8ecad"],
    "🐵":["monkey","#9b6849","#f3cf9a"],"🐰":["rabbit","#c7b8d2","#fff0e6"],"🐨":["koala","#8796a5","#dce0df"],"🦁":["lion","#c58635","#f5d391"],
    "🐧":["penguin","#314b62","#f4f0db"],"🦄":["unicorn","#f5eee2","#c993cc"],"🐙":["octopus","#bd6b9e","#f5cbdc"],"🐲":["dragon","#418f4e","#e2c257"],
    "🐶":["dog","#a46a43","#f4d1a0"],"🐱":["cat","#ca9b59","#f5e0ae"],"🐻":["bear","#875738","#e5c18e"],"🦖":["dino","#529581","#d3dca4"],"🦉":["owl","#97633e","#f6dba5"],"🦒":["giraffe","#d6a64f","#8b5b30"]
  };

  const atlas=["menu","home","book","headphones","ear","talk","chat","quill","puzzle","brain","balloon","rain","bolt","search","plus","rocket","back","trophy","check","cross","play","target","game","medal","sound","people","crown","heart","heart-empty","clock","warning","map","storm","gift","fire","spark","green","yellow","red","gem","star","lock","mic","next","leaf","repeat","flag","record","clipboard","bulb","broken","celebration","strength","paw","palette","numbers","trash","city","food","smile","fox","panda","koala","unicorn","octopus","dragon","dino"];
  const illustrations={"tiger":"p13-tiger","frog":"p13-frog","monkey":"p13-monkey","rabbit":"p13-rabbit","lion":"p13-lion","penguin":"p46-penguin","dog":"p13-dog","cat":"p13-cat","bear":"p13-bear","owl":"p46-owl","giraffe":"p46-giraffe","turtle":"p46-turtle","apple":"p13-apple","hand":"p13-hand","bag":"p13-bag","tree":"p13-tree","bread":"p13-bread","school":"p46-school","train":"p46-train","computer":"p46-computer","run":"p46-run","ball":"p13-ball"};
  const pattern=/(?:\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?)*|[↩✕☰])/gu;

  const heroPortraits=["fox","panda","tiger","frog","monkey","rabbit","koala","lion","penguin","unicorn","octopus","dragon","dog","cat","bear","dino"];
  function paintHero(el,key) {
    const index=heroPortraits.indexOf(key);
    if(index<0)return false;
    el.className="rpg-raster rpg-hero";
    el.style.backgroundPosition=(index%4/3*100)+"% "+(Math.floor(index/4)/3*100)+"%";
    return true;
  }
  function paintSprite(el,key) {
    const index=atlas.indexOf(key);
    if(index<0)return false;
    el.className="rpg-raster rpg-atlas";
    el.style.backgroundPosition=(index%9/8*100)+"% "+(Math.floor(index/9)/7*100)+"%";
    return true;
  }
  function icon(raw) {
    const key=raw.replace(/[\uFE0F\uFE0E]/g,""), av=animals[key], kind=av?"avatar":symbols[key], art=av?av[0]:kind;
    if(!kind)return null;
    const wrap=document.createElement("span");
    wrap.className="rpg-symbol";wrap.dataset.kind=kind;
    const original=document.createElement("span");original.className="rpg-original";original.textContent=raw;
    let picture=document.createElement("span");picture.setAttribute("aria-hidden","true");
    if(!(av && paintHero(picture,art)) && !paintSprite(picture,art)){
      const path=illustrations[art];if(!path)return null;
      const img=document.createElement("img");
      img.className="rpg-raster rpg-illustration";img.alt="";img.draggable=false;img.decoding="async";img.setAttribute("aria-hidden","true");
      img.addEventListener("error",()=>{const fallback=document.createElement("span");fallback.setAttribute("aria-hidden","true");paintSprite(fallback,av?"paw":"gem");img.replaceWith(fallback);},{once:true});
      img.src="img/"+path+".webp?v=4";picture=img;
    }
    wrap.append(original,picture);return wrap;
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
