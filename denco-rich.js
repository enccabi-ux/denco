/* DENCO rich text: only safe elements and formatting are copied into the live DOM. */
(()=>{
 const tags=new Set('P DIV BR B STRONG I EM U S STRIKE SPAN FONT H2 H3 H4 UL OL LI BLOCKQUOTE A IMG HR SUB SUP'.split(' '));
 const discard=new Set('SCRIPT STYLE IFRAME OBJECT EMBED SVG MATH TEMPLATE NOSCRIPT META LINK INPUT BUTTON SELECT TEXTAREA FORM AUDIO VIDEO SOURCE'.split(' '));
 const fonts=['Arial','Georgia','Verdana','Tahoma','Noto Sans KR','Malgun Gothic','Nanum Gothic','Nanum Myeongjo','serif','sans-serif','monospace'];
 const sizes=[12,14,16,18,24,32,40];
 const safeURL=s=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}};
 const imageURL=s=>/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/i.test(s||'')&&s.length<=1000000?s:'';
 function styles(from,to){const s=from.style; if(!s)return;
  const family=(s.fontFamily||from.getAttribute('face')||'').split(',')[0].trim().replace(/^['"]|['"]$/g,''); if(fonts.includes(family))to.style.fontFamily=family;
  const size=s.fontSize||'';const legacy=Number(from.getAttribute('size')); if(/^\d+(?:\.\d+)?(?:px|pt|em|rem|%)$/.test(size)){const n=parseFloat(size); if((size.endsWith('px')&&n>=10&&n<=48)||(size.endsWith('pt')&&n>=8&&n<=36)||(/(?:em|rem)$/.test(size)&&n>=.6&&n<=3)||(size.endsWith('%')&&n>=60&&n<=300))to.style.fontSize=size;}else if(legacy>=1&&legacy<=7)to.style.fontSize=sizes[legacy-1]+'px';
  for(const prop of ['color','backgroundColor']){const val=s[prop]||(prop==='color'?from.getAttribute('color'):'');if(val&&/^(#[0-9a-f]{3,8}|rgba?\([\d.,%\s]+\)|[a-z]{1,24})$/i.test(val))to.style[prop]=val;}
  if(['normal','bold','bolder','400','500','600','700','800','900'].includes(s.fontWeight))to.style.fontWeight=s.fontWeight;
  if(['normal','italic','oblique'].includes(s.fontStyle))to.style.fontStyle=s.fontStyle;
  if(/^(underline|line-through|none)( (underline|line-through))*$/.test(s.textDecorationLine))to.style.textDecorationLine=s.textDecorationLine;
  const align=s.textAlign||from.getAttribute('align');if(['left','center','right','justify'].includes(align))to.style.textAlign=align;
 }
 function clean(html){const tpl=document.createElement('template');tpl.innerHTML=String(html||'');const out=document.createElement('div');function visit(n,parent){if(n.nodeType===3){parent.append(document.createTextNode(n.data));return}if(n.nodeType!==1||discard.has(n.tagName))return;if(!tags.has(n.tagName)){for(const c of n.childNodes)visit(c,parent);return}let tag=n.tagName==='FONT'?'span':n.tagName.toLowerCase();let e=document.createElement(tag);if(tag==='img'){const src=imageURL(n.getAttribute('src'));if(!src)return;e.setAttribute('src',src);e.alt=(n.getAttribute('alt')||'본문 이미지').slice(0,150);const w=n.style.width||n.getAttribute('width')||'';if(/^(25|50|75|100)%$/.test(w))e.style.width=w;e.loading='lazy';}else if(tag==='a'){const href=safeURL(n.getAttribute('href'));if(!href){for(const c of n.childNodes)visit(c,parent);return}e.href=href;e.target='_blank';e.rel='noopener noreferrer';}styles(n,e);for(const c of n.childNodes)visit(c,e);parent.append(e)}for(const n of tpl.content.childNodes)visit(n,out);return out;}
 function plain(text){const d=document.createElement('div');d.textContent=String(text||'');return d.innerHTML.replace(/\r\n|\r|\n/g,'<br>')}
 function text(html){const d=clean(html);return [...d.childNodes].map(n=>extract(n)).join('').trim();function extract(n){if(n.nodeType===3)return n.data;if(n.tagName==='IMG')return '';if(n.tagName==='BR')return '\n';return [...n.childNodes].map(extract).join('')+(['P','DIV','H2','H3','H4','LI','BLOCKQUOTE'].includes(n.tagName)?'\n':'')}}
 window.DencoRich={clean,plain,text};
})();
