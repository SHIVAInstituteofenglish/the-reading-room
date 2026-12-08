/* SHIVA Institute of English — deterministic GRE Word of the Hour */
(function(){
  const words = Array.isArray(window.SHIVA_GRE_500) ? window.SHIVA_GRE_500 : [];
  const wordNode=document.getElementById("word-hour-word");
  const meaningNode=document.getElementById("word-hour-meaning");
  const indexNode=document.getElementById("word-hour-index");
  const clockNode=document.getElementById("word-hour-countdown");
  if(!wordNode||!meaningNode||!indexNode||!clockNode||!words.length)return;
  function hourNumber(d){const day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);return day*24+d.getHours();}
  function render(){
    const now=new Date();
    const slot=hourNumber(now);
    const index=((slot%words.length)+words.length)%words.length;
    const item=words[index];
    wordNode.textContent=item.word;
    meaningNode.textContent=item.meaning;
    indexNode.textContent="WORD "+String(index+1).padStart(2,"0")+" / "+words.length;
    const next=new Date(now);next.setHours(now.getHours()+1,0,0,0);
    const ms=next-now;
    const hh=Math.floor(ms/3600000),mm=Math.floor((ms%3600000)/60000),ss=Math.floor((ms%60000)/1000);
    clockNode.textContent="Next word in "+String(hh).padStart(2,"0")+":"+String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0");
  }
  render();window.setInterval(render,1000);
})();