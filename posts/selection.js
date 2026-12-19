(() => {
  "use strict";
  const letters = "ABCD";
  const rank = (s, ref) => ref.reduce((n, x) => n + (Math.abs(x - s) < 1e-9 ? 0.5 : x < s ? 1 : 0), 0) / ref.length;
  const mix = (c, h, w) => c * w + h * (1 - w);
  const pct = n => (n * 100).toFixed(1).replace(/\.0$/, "") + "%";
  const fixed = n => n.toFixed(2);
  const verdicts = [
    ["只读到“春”，裁片没有上下文。", "复核。去看字的四周和原片，先弄清它落在什么表面。"],
    ["原始拍摄文件也有这个字，笔画随壶腹弯曲。已确认是烧制时的落款。", "放行。它是器物的一部分，符合这一项规定。"],
    ["原片没有这个字，交付稿中另有一个可关闭的标题图层。", "退回排版稿，保留原因。若能补交原片，按新文件再查一次。"]
  ];
  function plates(box, out) {
    const cells = Array.from(box.querySelectorAll(".plates > div"));
    const make = (w, h) => Object.assign(document.createElement("canvas"), {width:w, height:h});
    const source = make(600,420);
    const g = source.getContext("2d");
    g.fillStyle = "#93664b";
    g.fillRect(0,0,600,420);
    for (let j=0; j<420; j+=5) {
      g.fillStyle = "rgba(55,16,9," + (0.05+0.035*Math.sin(j)) + ")";
      g.fillRect(0,j,600,2);
    }
    function ring(r, fill, line, size) {
      g.beginPath(); g.arc(218,210,r,0,Math.PI*2);
      if (fill) {g.fillStyle=fill;g.fill();}
      if (line) {g.strokeStyle=line;g.lineWidth=size;g.stroke();}
    }
    g.shadowColor="#31231ec9";g.shadowOffsetX=16;g.shadowOffsetY=16;g.shadowBlur=24;
    ring(185,"#eee8ce");g.shadowColor="transparent";
    ring(178,null,"#226067",4);ring(131,"#d0dfcf","#226067",3);
    ring(123,null,"#faf0d1",3);
    for(let j=0;j<320;j++) {
      const angle = Math.PI * 2 * j / 320;
      const x=Math.cos(angle), y=Math.sin(angle);
      g.beginPath();g.moveTo(218+x*137,210+y*137);g.lineTo(218+x*171,210+y*171);
      g.lineWidth=1.35;g.strokeStyle=j%8 ? "#194157" : "#b44320";g.stroke();
    }
    for (let j=0;j<7;j++) {
      const a=2*Math.PI*j/7;
      g.beginPath();g.ellipse(218+49*Math.cos(a),210+49*Math.sin(a),36,13,a+.4,0,Math.PI*2);
      g.fillStyle="#488686";g.fill();
    }
    ring(16,"#bd6539");
    function show(i,img,count) {
      const [all,detail]=cells[i].querySelectorAll("canvas");
      const ctx=all.getContext("2d"), mag=detail.getContext("2d");
      ctx.drawImage(img,0,0,600,420);
      ctx.strokeStyle="#f8ae52";ctx.lineWidth=4;ctx.strokeRect(330,182,80,56);
      mag.imageSmoothingEnabled=false;
      const k=img.width/600;
      mag.drawImage(img,330*k,182*k,80*k,56*k,0,0,300,210);
      cells[i].querySelector("small").textContent=img.width+" × "+img.height+"　"+(count/1000).toFixed(1)+" KB";
    }
    [source,make(150,105)].forEach((img,i)=>{
      if (i) img.getContext("2d").drawImage(source,0,0,150,105);
      img.toBlob(blob=>{if (blob) show(i,img,blob.size);},"image/png");
    });
    let serial=0;
    return q=>{
      const current=++serial;
      source.toBlob(blob=>{
        if (!blob || blob.type !== "image/jpeg") {out.textContent="当前浏览器无法输出 JPEG。";return;}
        if(current!==serial) return;
        const uri=URL.createObjectURL(blob), image=new Image();
        image.onload=()=>{
          URL.revokeObjectURL(uri);
          if (current!==serial) return;
          show(2,image,blob.size);
          out.textContent="金框标出了放大区域。对照下排，看看两道红线之间的细蓝线还能分清几条。";
        };
        image.onerror=()=>{URL.revokeObjectURL(uri);out.textContent="此浏览器未能显示压缩样图。";};
        image.src=uri;
      },"image/jpeg",q);
    };
  }
  document.querySelectorAll("[data-lab]").forEach(box=>{
    const $=s=>box.querySelector(s), all=s=>Array.from(box.querySelectorAll(s));
    const lab=box.dataset.lab, out=$("output"), ranges=all("input[type=range]");
    const paint=lab==="7" ? plates(box,out) : null;
    const example=lab==="6" ? JSON.parse($("code").textContent) : null;
    let mode=0, look="", reveal=false;
    function update() {
      const values=ranges.map(item=>Number(item.value));
      ranges.forEach((item,i)=>{item.parentElement.querySelector("b").textContent=item.value+(lab==="2"?"%":"");});
      all("[data-pick]").forEach((btn,i)=>btn.setAttribute("aria-pressed",String(mode===i)));
      all("[data-look]").forEach(btn=>btn.setAttribute("aria-pressed",String(look===btn.dataset.look)));
      const [n,a,b]=values;
      if (lab==="1") {
        if (!look) {out.textContent=mode?"先选让你觉得同样紧张、但做法不同的一幅。":"先看看壶腹从亮到暗的交界，再选图。";return;}
        const hints={B:"B 的明暗交界同样很窄，壶嘴前却多了留白。",C:"C 把暗影压低，壶嘴离边框更远，明暗过渡也更缓。",D:"D 留白较宽，釉色过渡柔和，上方也很明亮。"};
        out.textContent="你选了 "+look+"。"+hints[look]+(mode?"我会用 C 试另一种压迫感。你先注意到的是画框，还是暗影？":"我会用 B 示范硬光。再换一道题试试。");
      } else if (lab==="2") {
        const w=n/100, c=[.05,.10,.12,.15,.20], h=[.20,.60,.65,.70,.85];
        const ref=c.map((v,i)=>mix(v,h[i],w));
        const order=[[.9,.1],[.1,.9],[.55,.55]].map(([x,y],i)=>{
          const raw=mix(x,y,w);
          const s=mode===0?raw:mode===1?mix(rank(x,c),rank(y,h),w):rank(raw,ref);
          return {tag:"XYZ"[i],x,y,s};
        }).sort((x,y)=>y.s-x.s);
        const list=$(".ranking");list.replaceChildren();
        order.forEach(({tag,x,y,s})=>{
          const row=document.createElement("div");
          row.textContent=tag+"　("+fixed(x)+", "+fixed(y)+")　"+s.toFixed(3);
          const bar=document.createElement("i");bar.style.width=pct(s);row.append(bar);list.append(row);
        });
        out.textContent="第一名　"+order.filter(row=>Math.abs(row.s-order[0].s)<1e-9).map(row=>row.tag).join("、")+"。括号内始终显示原分。";
      } else if (lab==="3") {
        const x=letters[mode], y=letters[mode^1], z=letters[mode^2];
        out.textContent=x+" 按用光连 "+y+"，按机位连 "+z+"。先合分只连 "+letters[mode^3]+"，先连边则保留 "+y+" 和 "+z+"。";
        all(".nets svg").forEach(svg=>svg.querySelectorAll("circle").forEach((c,i)=>c.setAttribute("fill",i===mode?"#9d5320":"#1b2b2e")));
      } else if (lab==="couple") {
        out.textContent="各排各的 "+fixed(3.6+2*n)+"　统一排法 "+fixed(1.8+4*n)+"。"+(n===.9?"两种排法打平。":n<.9?"各排各的胜出，有两张可以跨组。":"统一排法胜出，四张的归属都对齐。");
      } else if (lab==="4") {
        $(".hint").textContent=verdicts[mode][0];$(".crop-study").dataset.state=String(mode);
        out.textContent=reveal?verdicts[mode][1]:"";$("[data-show]").textContent=reveal?"收起建议":"看处理建议";
      } else if (lab==="5") {
        const pass=20-n,review=8+n,wrong=Number(n<1)+Number(n<3),correct=pass-wrong;
        const tray=$(".tickets");tray.replaceChildren();
        for(let i=0;i<20;i++){
          const chip=document.createElement("span");
          chip.textContent=String(i+1).padStart(2,"0")+([0,2].includes(i)?"×":"");
          chip.className=i<n?"held":"";chip.title=i<n?"转入复核":"仍在放行名单";tray.append(chip);
        }
        out.textContent="划去的转入复核。通过 "+pass+" 张，复核 "+review+" 张，余下误放 "+wrong+" 张。\n精确率 "+(pass?pct(correct/pass):"无定义")+"　召回率 "+pct(correct/20)+"　自动覆盖率 "+pct((pass+12)/40)+"\n人工用时　甲 "+fixed(20*a+3*b)+" 分钟，乙 "+fixed(pass*a+review*b)+" 分钟。";
      } else if(lab==="6"){
        const [move,view,rights]=all("input").map(x=>x.checked);
        const data=JSON.parse(JSON.stringify(example));
        if(move){data.pot.strip=data.reading.strip;delete data.reading.strip;}
        $("code").textContent=JSON.stringify(data,null,2);
        const issues=[];
        if(!Object.hasOwn(data.pot,"strip")) issues.push("pot 缺 strip");
        if(Object.hasOwn(data.reading,"strip")) issues.push("reading 多出 strip");
        if(data.reading.basis!=="/pot/strip"||!data.pot.strip?.trim()) issues.push("依据没有指到有效文字");
        const open=[];
        if(!view)open.push("核实画面与解释");
        if(!rights)open.push("核对原图状态、来源和许可");
        out.textContent="结构提示 "+issues.length+" 条。"+issues.join("，")+(issues.length?"。先修位置。":"")+(open.length?"还需"+open.join("、")+"。":issues.length?"":"练习中的三项要求都已满足，可列入本轮清单。");
      } else if(lab==="7") paint(n);
      else if(lab==="8"){
        const rest=mode?120:120-n,gb=6+rest*.05,minutes=12+(n+rest)*.2;
        out.textContent="第二台处理 "+rest+" 张。共下载 "+fixed(gb)+" GB，计算机器共开 "+minutes.toFixed(1)+" 分钟。\n算力 "+fixed(minutes*.2)+" + 传输 "+fixed(gb*.3)+" + 存储 0.40 + 固定 1.00 = "+fixed(minutes*.2+gb*.3+1.4)+" 单位。";
      }
    }
    box.addEventListener("input",update);
    box.addEventListener("click",event=>{
      const btn=event.target.closest("button");
      if(!btn)return;
      if(btn.hasAttribute("data-pick")){mode=Number(btn.dataset.pick);look="";reveal=false;}
      if(btn.hasAttribute("data-look"))look=btn.dataset.look;
      if(btn.hasAttribute("data-show"))reveal=!reveal;
      update();
    });
    update();
  });
})();
