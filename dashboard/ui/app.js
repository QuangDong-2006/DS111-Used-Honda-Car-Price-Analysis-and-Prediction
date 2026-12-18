"use strict";
const $ = id => document.getElementById(id);
const icon = (name, size=17) => `<i data-lucide="${name}" width="${size}" height="${size}"></i>`;
const esc = val => String(val ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const fmt = (x,d=0) => x==null || !Number.isFinite(+x) ? "—" : (+x).toLocaleString("vi-VN",{maximumFractionDigits:d,minimumFractionDigits:d});
const amount = n=>fmt(n,2).replace(/,00$/, "").replace(/(,\d)0$/, "$1");
const sign = n => n==null?"—":(n>0?"+":"")+fmt(n,2);
const sum = a => a.reduce((s,x)=>s+x,0);
const mean = a => a.length ? sum(a)/a.length : null;
function q(a,p=.5) {
  if(!a.length) return null;
  const b=[...a].sort((x,y)=>x-y), k=(b.length-1)*p, i=Math.floor(k);
  return b[i]+(k-i)*((b[i+1]??b[i])-b[i]);
}
const values = (a,k) => a.map(r=>r[k]).filter(x=>x!=null);
const unique = (a,k) => [...new Set(values(a,k))].sort((x,y)=>String(x).localeCompare(String(y),"vi",{numeric:true}));
const prices = a=>values(a,"price");
const med = a=>q(prices(a));
const groups = (a,k) => Object.entries(a.reduce((m,r)=>{
  const name=typeof k==="function"?k(r):r[k];(m[name]??=[]).push(r);return m;
},Object.create(null))).sort((a,b)=>b[1].length-a[1].length);
const mae = a=>mean(a.map(r=>Math.abs(r.err)));
const pct=(n,total)=>total?fmt(100*n/total,1)+"%":"—";
let theme="navy";
try { theme=localStorage.getItem("honda-theme")==="light"?"light":"navy"; } catch {}
document.documentElement.dataset.theme=theme;
let purple,green,blue,coral,gold,palette;
const token=k=>getComputedStyle(document.documentElement).getPropertyValue("--"+k).trim();
function themeColors(){
  [purple,green,blue,coral,gold]=["purple","green","blue","coral","gold"].map(token);
  palette=[purple,green,blue,gold,coral,...(theme==="light"?["#8c4fca","#087f9d","#b83d85","#496780","#6d737e"]:["#d4a5ff","#66ddeb","#f49cdd","#afc7e7","#a6b2c8"])];
}
themeColors();

const menu=[
  ["layout-dashboard","Tổng quan"],["chart-no-axes-combined","Phân tích giá"],
  ["sliders-horizontal","Yếu tố liên quan"],["users","Người bán"],
  ["chart-spline","Đánh giá mô hình"],["calculator","Dự đoán giá"]
];
const titles=["Tổng quan giá rao","Phân tích giá xe","Yếu tố liên quan đến giá","So sánh người bán","Hiệu quả dự đoán","Dự đoán giá rao"];
const categories={model:"Dòng xe",variant:"Phiên bản",region:"Khu vực",seller_type:"Người bán",fuel_type:"Nhiên liệu",body_type:"Kiểu dáng",gearbox:"Hộp số",origin:"Xuất xứ",color:"Màu xe"};
const pictured=["CR-V","City","Civic","HR-V","BR-V","Brio","Accord","Jazz","Odyssey"];
const app=$("app"), dialog=$("dialog");
let data, all=[], rows=[], page=0, filters={}, query="", hero=0, plots=[], order="dong_csv", reverse=false, offset=0, tab="model", showFlags=true;
let car={model:"City",year:2021,region:"Tp Hồ Chí Minh",seller_type:"Cá nhân",km:66000}, pending=null, answer=null;
const post=(type,more={})=>parent.postMessage({isStreamlitMessage:true,type:"streamlit:"+type,...more},"*");
window.addEventListener("message",e=>{
  if(e.source!==parent||e.data?.type!=="streamlit:render")return;
  const args=e.data.args;
  if(!data){
    data=args.content;
    all=data.rows.map(r=>({...r,age:2026-r.year,err:r.du_doan_trieu-r.price}));
    initCar(); render();
  }
  if(pending && pending===args.response?.id){
    answer=args.response;pending=null;if(page===5)render();
  }
});
post("componentReady",{apiVersion:1});
post("setFrameHeight",{height:900});
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>$("toast").classList.remove("show"),3000)}
function btn(action,text,ico,cls="",title=text){
  return `<button class="${cls}" data-act="${esc(action)}" aria-label="${esc(title)}" title="${esc(title)}">${ico?icon(ico):""}${text?`<span>${esc(text)}</span>`:""}</button>`;
}
function options(list,sel,first=""){
  return (first?`<option value="">${first}</option>`:"")+list.map(x=>`<option ${String(sel)===String(x)?"selected":""} value="${esc(x)}">${esc(x)}</option>`).join("");
}
function field(label,k,items,val,first=""){
  return `<label>${label}<select name="${k}">${options(items,val,first)}</select></label>`;
}
function modal(title,body){
  dialog.innerHTML=`<div class="row"><h2>${esc(title)}</h2>${btn("close","","x","square","Đóng")}</div>${body}`;
  dialog.showModal();dialog.scrollTop=0;lucide.createIcons();
}
function filterDialog(){
  const f=filters;
  let cats=Object.entries(categories).filter(([k])=>!(page===3&&k==="seller_type"));
  const pair=(key,name,low,high)=>`<label>${name}<div class="pair">${["Min","Max"].map((end,i)=>`<input type="number" name="${key+end}" placeholder="${i?high:low}" value="${f[key+end]??""}" min="${low}" max="${high}" step="${key==="year"?1:"any"}" aria-label="${name} ${i?"tối đa":"tối thiểu"}">`).join("–")}</div></label>`;
  modal("Bộ lọc tin đăng",`<form id="filters"><div class="fields">${cats.map(([k,l])=>field(l,k,unique(k==="variant"&&f.model?all.filter(r=>r.model===f.model):all,k),f[k],"Tất cả")).join("")}
    ${pair("year","Năm sản xuất",2005,2026)}${pair("price","Giá rao (triệu đồng)",0,1205)}${pair("km_driven","Quãng đường (km)",0,387000)}
    ${field("Thông tin quãng đường","known",["Có km","Thiếu km"],f.known,"Tất cả")}
    ${field("Cờ rà soát","flag",["Có cờ","Không có cờ"],f.flag,"Tất cả")}
    </div><p class="muted">Đặt khoảng km sẽ chỉ giữ các tin có số km. ${page===3?"Trang này luôn so sánh cả hai loại người bán.":""}</p>
    <div class="row"><button type="button" data-act="reset">Đặt lại</button><button class="primary" type="submit">Áp dụng bộ lọc</button></div></form>`);
  const form=$("filters");
  form.elements.model.onchange=e=>form.elements.variant.innerHTML=options(unique(all.filter(r=>!e.target.value||r.model===e.target.value),"variant"),"","Tất cả");
  form.onsubmit=e=>{
    e.preventDefault();
    const next=Object.fromEntries([...new FormData(form)].filter(([,v])=>v!==""));
    for(const k of ["price","year","km_driven"]){
      if(+next[k+"Min"]>+next[k+"Max"]){form.elements[k+"Min"].setCustomValidity("Giá trị nhỏ nhất vượt giá trị lớn nhất");form.reportValidity();form.elements[k+"Min"].setCustomValidity("");return}
    }
    if(page===3 && filters.seller_type)next.seller_type=filters.seller_type;
    filters=next;refresh();
  };
}
function matches(r){
  if(query && !normalize([r.model,r.year,r.variant,r.region,r.seller_type,r.body_type].join(" ")).includes(normalize(query)))return false;
  return Object.entries(filters).every(([k,v])=>{
    if(k==="seller_type"&&page===3)return true;
    if(k==="known")return (r.km_driven==null)===(v==="Thiếu km");
    if(k==="flag")return r.flag===(v==="Có cờ");
    if(k.endsWith("Min")||k.endsWith("Max")){
      const n=r[k.slice(0,-3)];
      return n!=null && (k.endsWith("Min")?n>=+v:n<=+v);
    }
    return r[k]===v;
  });
}
function normalize(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("đ","d").trim()}
const section=(title,body,extra="",cls="")=>`<section class="panel ${cls}"><div class="row section-title"><h3>${title}</h3>${extra}</div>${body}</section>`;
const grid=(a,b,cls="")=>`<div class="grid ${cls}">${a}${b}</div>`;
const note=s=>`<div class="note">${icon("lightbulb",18)}<div>${s}</div></div>`;
const hint=s=>`<div class="hint">${s}</div>`;
function kpis(items){
  return `<section class="kpis">${items.map(([label,n,u,ico,sub],i)=>`<div class="kpi ${i===[1,1,0,3,0][page]?"featured-kpi":""}"><div class="klabel">${label}</div><div class="value"><b>${icon(ico,19)}</b>${n}<small>${u}</small></div><div class="sub">${sub}</div></div>`).join("")}</section>`;
}
function chart(traces,layout={},height=252,click){
  const id="plot"+plots.length;
  plots.push(()=>{
    let ax={gridcolor:token("grid"),zerolinecolor:token("line"),automargin:true,tickfont:{size:12,color:token("faint")},fixedrange:true};
    const base={paper_bgcolor:"transparent",plot_bgcolor:"transparent",margin:{l:32,r:15,t:14,b:35},
      font:{family:"Inter, sans-serif",size:12,color:token("ink")},colorway:palette,
      hoverlabel:{bgcolor:token("hover"),font:{color:token("ink"),family:"Inter",size:13}},
      showlegend:false,legend:{orientation:"h",x:0,y:1.15,font:{size:12}},...layout,
      xaxis:{...ax,...layout.xaxis},yaxis:{...ax,...layout.yaxis}};
    const target=$(id);
    if(!target)return;
    Plotly.newPlot(target,traces,base,{responsive:true,displaylogo:false,displayModeBar:false,scrollZoom:false});
    if(click)target.on("plotly_click",ev=>click(ev.points[0]));
  });
  return `<div class="chart"><div id="${id}" style="height:${height}px"></div>${btn("png:"+id,"","image-down","save","Tải biểu đồ PNG")}</div>`;
}
function bar(names,vals,horizontal=false,color=purple){
  return {type:"bar",x:horizontal?vals:names,y:horizontal?names:vals,orientation:horizontal?"h":"v",marker:{color,cornerradius:5},hovertemplate:"%{y} · %{x:,.1f}<extra></extra>"};
}
function hbar(g,fn,k,h=255){
  const a=[...g].reverse(),names=a.map(x=>x[0]),vals=a.map(x=>fn(x[1]));
  return chart([{...bar(names,vals,true),text:vals.map(x=>fmt(x,1)),textposition:"outside",textfont:{color:token("ink")},cliponaxis:false}],
    {xaxis:{range:[0,Math.max(...vals)*1.26],showgrid:true},yaxis:{type:"category",showgrid:false}},h,k?p=>select(k,p.y):null);
}
const line=(x,y,color=purple)=>({x,y,type:"scatter",mode:"lines+markers",line:{color,width:2.5},marker:{size:6}});
function histogram(arr,label="Giá rao (triệu đồng)",color=purple){
  return chart([{type:"histogram",x:arr,marker:{color,cornerradius:4},nbinsx:22,hovertemplate:"%{x} · %{y} tin<extra></extra>"}],
        {bargap:.08,xaxis:{title:{text:label},showgrid:false},yaxis:{rangemode:"tozero"}});
}
function ring(a,key){
  const g=groups(a,key),names=g.map(x=>x[0]),nums=g.map(x=>x[1].length);
  const colors=names.map((name,i)=>key==="seller_type"?(name==="Cửa hàng"?purple:green):palette[i]);
  return chart([{type:"pie",labels:names,values:nums,hole:.72,sort:false,textinfo:"none",marker:{colors,line:{color:token("panel"),width:3}},hovertemplate:"%{label} · %{value} tin<extra></extra>"}],
    {margin:{l:0,r:0,b:5,t:0},annotations:[{x:.5,y:.5,text:`<b>${a.length}</b><br><span style="font-size:11px">tin đăng</span>`,showarrow:false,font:{size:21,color:token("ink")}}]},150,p=>select(key,p.label))+
    g.map(([k,v],i)=>`<button class="legend" data-act="sel:${key}:${esc(k)}"><i style="background:${colors[i]}"></i>${esc(k)}<b>${v.length}</b><span>${pct(v.length,a.length)}</span></button>`).join("");
}
function modelImage(m){
  if(!pictured.includes(m))return icon("car-front",44);
  const version = m==="City" || m==="HR-V" ? "?v=transparent" : "";
  return `<img src="assets/${m.toLowerCase()}.png${version}" alt="Honda ${esc(m)}" decoding="async">`;
}
function featured(){
  const models=groups(rows,"model");
  hero=(hero+models.length)%models.length;
  const [m,g]=models[hero], years=values(g,"year");
  return section("Dòng xe nổi bật",`<div class="car-stage">${btn("prev","","chevron-left","arrow","Dòng trước")}<div class="orbit"></div>${modelImage(m)}${btn("next","","chevron-right","arrow","Dòng tiếp theo")}</div>
    <div class="row car-title"><div><small>Dòng xe</small><h2>Honda ${esc(m)}</h2></div><div><small>Giá trung vị</small><h2 class="car-price">${fmt(med(g),1).replace(",0","")} triệu</h2></div></div>
    <div class="specs"><span>${icon("layers",14)}${g.length} tin</span><span>${icon("calendar-days",14)}${Math.min(...years)}–${Math.max(...years)}</span><span>${icon("gauge",14)}${fmt(q(values(g,"km_driven")))} km</span></div>`,
    btn("sel:model:"+m,"Xem chi tiết","arrow-up-right","small reverse"),"feature");
}
function overview(){
  const g=groups(rows,"model"),a=g.slice(0,6),kms=values(rows,"km_driven");
  const series=["Cửa hàng","Cá nhân"].map((name,i)=>({name,type:"bar",x:a.map(x=>x[0]),y:a.map(x=>x[1].filter(r=>r.seller_type===name).length),
    marker:{color:[purple,green][i],line:{width:1.6,color:token("panel")},cornerradius:7},hovertemplate:`%{x} · ${name}<br>%{y} tin<extra></extra>`}));
  const count=tab==="model";
  const chartBody=count?`<div class="keys"><span>Cửa hàng</span><span>Cá nhân</span></div>`+chart(series,{barmode:"stack",bargap:.29,barcornerradius:6,xaxis:{showgrid:false,type:"category"},yaxis:{nticks:5},margin:{t:26,l:28,r:8,b:29},annotations:a.map(([name,ads])=>({x:name,y:ads.length,text:String(ads.length),showarrow:false,yshift:13,font:{color:token("ink"),size:12}}))},231,p=>select("model",p.x)):histogram(prices(rows));
  return kpis([
    ["Số tin đăng",fmt(rows.length),"","files",`<em>${pct(rows.length,all.length)}</em> trên 649 tin`],
    ["Giá rao trung vị",fmt(med(rows),1).replace(",0",""),"triệu","wallet",`Q1–Q3 · ${amount(q(prices(rows),.25))}–${amount(q(prices(rows),.75))} triệu`],
    ["Tuổi xe trung vị",fmt(q(values(rows,"age")),1).replace(",0",""),"năm","calendar-days","Theo mốc năm 2026"],
    ["Quãng đường trung vị",fmt(q(kms)),"km","gauge",`<em>${kms.length} tin</em> có số km`]
  ])+grid(section(count?"Số tin theo dòng xe":"Phân phối giá rao",chartBody,`<div class="switch">${btn("tab:model","Số tin","",count?"on":"")}${btn("tab:price","Giá rao","",count?"":"on")}</div>`),featured(),"main-pair")+
    grid(section("Danh sách tin đăng",table(rows,5),btn("list","Xem tất cả","arrow-up-right","small reverse")),section("Cơ cấu người bán",ring(rows,"seller_type")),"table-pair")+
    note(`<b>${esc(g[0][0])}</b> có nhiều tin nhất trong lựa chọn (${g[0][1].length}/${rows.length}). Giá rao trung bình ${fmt(mean(prices(rows)),2)} triệu đồng. ${rows.length-kms.length} tin thiếu km.`)+
    grid(section("Số tin theo khu vực",hbar(groups(rows,"region"),a=>a.length,"region")),section("Kiểu dáng xe",treemap()))+
    section("Số tin theo năm sản xuất",yearChart(false));
}
function treemap(){
  const g=groups(rows,"body_type");
  return chart([{type:"treemap",labels:g.map(x=>x[0]),parents:g.map(()=>""),values:g.map(x=>x[1].length),textinfo:"label+value",marker:{colors:palette},pathbar:{visible:false}}],{margin:{l:0,t:0,b:0,r:0}},255,p=>select("body_type",p.label));
}
function yearChart(age){
  const key=age?"age":"year",g=groups(rows,key).sort((a,b)=>a[0]-b[0]),x=g.map(a=>+a[0]);
  return chart([age?line(x,g.map(a=>med(a[1]))):{...bar(x,g.map(a=>a[1].length)),hovertemplate:"Năm %{x} · %{y} tin<extra></extra>"}],{xaxis:{tickformat:"d",showgrid:false},yaxis:{rangemode:"tozero"}},230,p=>{if(!age){filters.yearMin=filters.yearMax=p.x;refresh()}});
}

function box(key){
  const g=groups(rows,key);
  return chart(g.map(([n,a],i)=>({type:"box",name:n,y:prices(a),marker:{color:palette[i%10]},boxpoints:"outliers",quartilemethod:"linear"})),{xaxis:{showgrid:false},yaxis:{title:{text:"Triệu đồng"}}},280,p=>select(key,p.data.name));
}
function priceAnalysis(){
  const a=prices(rows),g=groups(rows,"model").sort((a,b)=>med(b[1])-med(a[1]));
  const yrs=unique(rows,"year"),models=g.map(x=>x[0]);
  const z=g.map(([,v])=>yrs.map(y=>med(v.filter(r=>r.year===y))));
  const sizes=g.map(([,v])=>yrs.map(y=>v.filter(r=>r.year===y).length));
  const heat=chart([{type:"heatmap",z,x:yrs,y:models,customdata:sizes,hoverongaps:false,xgap:3,ygap:3,colorscale:[[0,token("heat-low")],[.55,purple],[1,green]],colorbar:{thickness:10},hovertemplate:"%{y} · %{x}<br>%{z:.1f} triệu · %{customdata} tin<extra></extra>"}],{xaxis:{type:"category",showgrid:false},yaxis:{showgrid:false}},Math.max(200,g.length*29+70),p=>{filters.model=p.y;filters.yearMin=filters.yearMax=p.x;refresh()});
  const range=chart([{type:"scatter",mode:"markers",x:g.map(v=>med(v[1])),y:models,marker:{size:9,color:green},error_x:{type:"data",symmetric:false,array:g.map(v=>q(prices(v[1]),.75)-med(v[1])),arrayminus:g.map(v=>med(v[1])-q(prices(v[1]),.25)),color:purple,thickness:4}}],{yaxis:{type:"category",showgrid:false}},280,p=>select("model",p.y));
  return kpis([["Thấp nhất",fmt(Math.min(...a)),"triệu","arrow-down","Giá rao"],["Trung vị",fmt(q(a),1),"triệu","wallet","Phân vị 50%"],["Trung bình",fmt(mean(a),1),"triệu","chart-column",rows.length+" tin"],["Cao nhất",fmt(Math.max(...a)),"triệu","arrow-up","Giá rao"]])+
   grid(section("Phân phối giá",histogram(a)),section("Giá theo dòng xe",box("model")))+
   section("Giá trung vị theo dòng và năm sản xuất · triệu đồng",heat+hint("Ô trống là nhóm chưa có tin. Chọn một ô để xem các tin tương ứng."))+
   grid(section("Trung vị và khoảng Q1–Q3 · triệu đồng",range),section("Trung vị theo khu vực · triệu đồng",hbar(groups(rows,"region"),med,"region",280)))+
   grid(section("Trung vị theo phiên bản · triệu đồng",hbar(groups(rows,"variant"),med,"variant",355)),section("Xếp hạng giá trung vị",simpleTable(["Dòng","Số tin","Q1","Trung vị","Q3"],g.map(([n,v])=>[n,v.length,amount(q(prices(v),.25)),amount(med(v)),amount(q(prices(v),.75))]))))+
   section("Tin phù hợp",table(rows,8));
}
function ranks(nums){
  const a=[...nums].sort((x,y)=>x-y), lookup=new Map();
  for(let i=0;i<a.length;){let j=i+1;while(j<a.length&&a[j]===a[i])j++;lookup.set(a[i],(i+j+1)/2);i=j}
  return nums.map(n=>lookup.get(n));
}
function rho(x,y,source=rows){
  const a=source.filter(r=>r[x]!=null&&r[y]!=null);
  const centered=k=>ranks(values(a,k)).map(v=>v-(a.length+1)/2);
  const u=centered(x),v=centered(y),sq=t=>sum(t.map(n=>n*n)),den=Math.sqrt(sq(u)*sq(v));
  return den?sum(u.map((n,i)=>n*v[i]))/den:null;
}
function points(a,x,y,tx,ty,bubble=false,diag=false){
  const z=a.filter(r=>r[x]!=null&&r[y]!=null);
  if(!z.length)return hint("Không có cặp quan sát hợp lệ.");
  const traces=[{type:"scatter",mode:"markers",x:values(z,x),y:values(z,y),customdata:z.map(r=>r.dong_csv),
    marker:{size:bubble?z.map(r=>5+Math.sqrt(r.km_driven)/32):7,opacity:.75,color:z.map(r=>r.flag&&showFlags?coral:(y==="du_doan_trieu"?gold:blue))},
    text:z.map(r=>`${r.model} ${r.year} · ${fmt(r.price)} triệu<br>${r.km_driven==null?"Thiếu km":fmt(r.km_driven)+" km"} · ${r.seller_type}${r.flag?" · Có cờ":""}`),
    hovertemplate:"%{text}<br>"+ty+" · %{y:.1f}<extra></extra>"}];
  if(diag){
    const v=[...values(z,x),...values(z,y)],ends=[Math.min(...v),Math.max(...v)];
    traces.push({...line(ends,ends,blue),mode:"lines",hoverinfo:"skip"});
  }
  return chart(traces,{xaxis:{title:{text:tx}},yaxis:{title:{text:ty}}},276,p=>{if(p.customdata)detail(p.customdata)})+hint(z.length+" tin · Chọn điểm để xem chi tiết");
}
function factors(){
  const keys=["age","km_driven","price"],names=["Tuổi","Km","Giá"],z=keys.map(k=>keys.map(j=>rho(k,j)));
  const heat=chart([{type:"heatmap",x:names,y:names,z,zmin:-1,zmax:1,colorscale:[[0,"#6558d9"],[.5,token("heat-mid")],[1,"#207a67"]],text:z.map(row=>row.map(n=>fmt(n,3))),texttemplate:"%{text}",textfont:{size:14,color:token("ink")},showscale:false,xgap:3,ygap:3}],{},275);
  const km=rows.filter(r=>r.km_driven!=null),tops=groups(km,"model").slice(0,3);
  const within=groups(km,r=>r.model+" "+r.year).filter(([,v])=>v.length>=8&&unique(v,"price").length>=3&&unique(v,"km_driven").length>=3);
  return kpis([["Tuổi và giá",fmt(z[0][2],3),"","calendar-days",rows.length+" cặp"],["Km và giá",fmt(z[1][2],3),"","gauge",km.length+" cặp"],["Tuổi và km",fmt(z[0][1],3),"","route",km.length+" cặp"],["Tin có cờ",rows.filter(r=>r.flag).length,"tin","flag","Giữ trong mẫu"]])+
    note("Hệ số Spearman mô tả liên hệ theo thứ hạng. Ô “—” xuất hiện khi thiếu cặp dữ liệu hoặc một biến không thay đổi. Biểu đồ theo tuổi không đo khấu hao của từng xe.")+
    grid(section("Tuổi xe và giá rao",points(rows,"age","price","Tuổi xe (năm)","Giá (triệu đồng)"),btn("flags",showFlags?"Ẩn màu cờ":"Tô màu cờ","flag","small")),section("Quãng đường và giá rao",points(rows,"km_driven","price","Km đã đi","Giá (triệu đồng)")))+
    grid(section("Tương quan Spearman",heat),section("Tuổi và giá · diện tích điểm tăng theo km",points(km,"age","price","Tuổi xe (năm)","Giá (triệu đồng)",true)))+
    section("Giá trung vị theo tuổi xe · triệu đồng",yearChart(true))+
    `<div class="trio">${tops.map(([m,a])=>section(m,points(a,"km_driven","price","Km đã đi","Giá (triệu đồng)"))).join("")}</div>`+
    section("Quan hệ km và giá trong cùng dòng × năm",hint("Từ 8 tin có km, ít nhất 3 mức km và 3 mức giá. Số nhóm đạt điều kiện · "+within.length)+simpleTable(["Nhóm","Số tin","Spearman"],within.map(([n,a])=>[n,a.length,fmt(rho("km_driven","price",a),3)])))+
    `<div class="trio">${["fuel_type","gearbox","origin"].map(k=>section(categories[k],box(k))).join("")}</div>`;
}
const shop=a=>a.filter(r=>r.seller_type==="Cửa hàng");
const privateAds=a=>a.filter(r=>r.seller_type==="Cá nhân");
function seller(){
  const g=groups(rows,r=>r.model+" "+r.year).map(([name,a])=>{
    const s=shop(a),p=privateAds(a),sm=mean(prices(s)),pm=mean(prices(p));
    return {name,a,s,p,sm,pm,d:sm-pm};
  }).filter(v=>v.s.length>=3&&v.p.length>=3);
  const a=g.flatMap(v=>v.a),delta=a.length?sum(g.map(v=>v.d*v.a.length))/a.length:null;
  const raw=v=>shop(v).length&&privateAds(v).length?mean(prices(shop(v)))-mean(prices(privateAds(v))):null;
  const vals=[raw(rows),raw(a),delta],lab=["Thô","Cùng mẫu","Chuẩn hóa"];
  const low=Math.min(0,...vals),high=Math.max(0,...vals);
  const padding=Math.max(1,high-low)*.22;
  const s=shop(rows),p=privateAds(rows), models=groups(rows,"model"),names=models.map(x=>x[0]);
  const bars=(ratio)=>[shop,privateAds].map((fn,i)=>({...bar(names,models.map(([,a])=>ratio?100*fn(a).length/a.length:mean(prices(fn(a)))),false,palette[i]),name:["Cửa hàng","Cá nhân"][i],hovertemplate:"%{x} · %{y:.1f}"+(ratio?"%":" triệu")+"<extra>%{fullData.name}</extra>"}));
  const fixed=data.sensitivity,ys=["Mẫu chính","Tạm tách tin có cờ"];
  const ci=chart([{type:"scatter",mode:"markers",x:fixed.map(r=>r.delta),y:ys,marker:{size:11,color:green},error_x:{type:"data",symmetric:false,array:fixed.map(r=>r.hi-r.delta),arrayminus:fixed.map(r=>r.delta-r.lo),color:purple,thickness:3}}],{xaxis:{zerolinecolor:token("faint"),title:{text:"Cửa hàng trừ cá nhân (triệu đồng)"}},yaxis:{showgrid:false}},180);
  return kpis([["Cửa hàng",s.length,"tin","store",pct(s.length,rows.length)],["Cá nhân",p.length,"tin","user-round",pct(p.length,rows.length)],["Đủ điều kiện",a.length,"tin","list-checks",g.length+" nhóm dòng × năm"],["Chênh chuẩn hóa",sign(delta),"triệu","scale",pct(a.length,rows.length)+" mẫu được chọn"]])+
    note("So sánh giá trung bình cửa hàng trừ cá nhân. Mỗi nhóm dòng × năm cần ít nhất 3 tin mỗi bên. Trọng số theo tổng số tin từng nhóm đủ điều kiện. Bộ lọc loại người bán được tạm tắt.")+
    grid(section("Chênh trung bình · triệu đồng",chart([{...bar(lab,vals,false,[purple,blue,green]),text:vals.map(sign),textposition:"outside",textfont:{color:token("ink")},hovertemplate:"%{x} · %{y:.2f} triệu<extra></extra>"}],{xaxis:{showgrid:false},yaxis:{range:[low-padding,high+padding]}})+hint(a.length?`Mẫu thô ${rows.length} tin · Mẫu so sánh ${a.length} tin`:"Chưa đủ nhóm để tính chênh chuẩn hóa.")),
      section("Giá trung bình theo dòng · triệu đồng",chart(bars(false),{barmode:"group",showlegend:true,xaxis:{showgrid:false}})))+
    grid(section("Cơ cấu người bán trong từng dòng · %",chart(bars(true),{barmode:"stack",showlegend:true,xaxis:{showgrid:false}})),
      section("Khoảng bootstrap 95% · nghiên cứu gốc",ci+hint("Cố định, không theo bộ lọc · 3.000 lần lấy mẫu. Mẫu chính 398 tin, từ −12,90 đến +4,97 triệu. Khoảng chứa 0 nên chưa xác định được chiều chênh lệch.")))+
    section("Số tin theo dòng xe và năm sản xuất",chart([{type:"heatmap",x:unique(rows,"year"),y:names,z:models.map(([,a])=>unique(rows,"year").map(y=>a.filter(r=>r.year===y).length||null)),xgap:2,ygap:2,colorscale:[[0,token("heat-low")],[1,purple]],hovertemplate:"%{y} · %{x} · %{z} tin<extra></extra>"}],{xaxis:{type:"category"}},310))+
    section("Nhóm đủ điều kiện · triệu đồng",simpleTable(["Dòng và năm","Tin cửa hàng","Tin cá nhân","TB cửa hàng","TB cá nhân","Chênh","Trọng số"],g.map(v=>[v.name,v.s.length,v.p.length,fmt(v.sm,2),fmt(v.pm,2),sign(v.d),pct(v.a.length,a.length)])))+
    section("Độ nhạy · nghiên cứu gốc, không theo bộ lọc",simpleTable(["Kịch bản","Tin so sánh","Nhóm","Chênh (triệu)","Khoảng 95%"],fixed.map(r=>[r.kich_ban,r.n_compare,r.n_groups,sign(r.delta),sign(r.lo)+" đến "+sign(r.hi)])));
}
function performance(){
  const m=data.metrics,f=data.folds,err=values(rows,"err"),avg=mean(prices(rows)),sse=sum(err.map(v=>v*v)),sst=sum(rows.map(r=>(r.price-avg)**2));
  const labs=["Dưới 300","300 – <500","500 – <800","Từ 800"],bands=labs.map((n,i)=>[n,rows.filter(r=>r.price>=[0,300,500,800][i]&&r.price<[300,500,800,Infinity][i])]).filter(x=>x[1].length);
  const mapping={xe_age:"Tuổi xe",km_10k:"Quãng đường",km_thieu:"Cờ thiếu km",model:"Dòng xe",variant:"Phiên bản",fuel_type:"Nhiên liệu",region:"Khu vực",seller_type:"Người bán",mileage_group:"Km và cờ thiếu"};
  const ab=data.ablation.slice(1).sort((a,b)=>a.delta-b.delta);
  return kpis([["MAE",fmt(mae(rows),2),"triệu","target","Sai số tuyệt đối TB"],["RMSE",fmt(Math.sqrt(sse/rows.length),2),"triệu","activity","Nhạy với sai số lớn"],["R²",fmt(sst>1e-8?1-sse/sst:null,3),"","chart-spline","Hệ số xác định"],["Độ lệch TB",sign(mean(err)),"triệu","move-horizontal","Dự đoán trừ giá rao"]])+
   note(`Random Forest · 400 cây · 8 biến. Mỗi tin có một dự đoán ngoài tập huấn luyện (OOF). Các chỉ số trên được tính từ ${rows.length} tin đang chọn. Kết quả chưa kiểm chứng trên nguồn mới.`)+
   grid(section("Giá rao và dự đoán OOF",points(rows,"price","du_doan_trieu","Giá rao (triệu)","Dự đoán (triệu)",false,true)),section("Sai số theo giá rao",points(rows,"price","err","Giá rao (triệu)","Sai số (triệu)")))+
   grid(section("Phân phối sai số",histogram(err,"Dự đoán trừ giá rao (triệu)",green)),section("MAE theo dòng xe · triệu đồng",hbar(groups(rows,"model"),mae,"model")))+
   grid(section("MAE theo khoảng giá · triệu đồng",hbar(bands.map(([n,a])=>[n+" (n="+a.length+")",a]),mae)),section("Sai số theo thông tin km",simpleTable(["Nhóm","Tin","MAE","Độ lệch TB"],groups(rows,r=>r.km_driven==null?"Thiếu km":"Có km").map(([n,a])=>[n,a.length,fmt(mae(a),2),sign(mean(values(a,"err")))]))+hint("Đơn vị triệu đồng. Độ lệch dương nghĩa là dự đoán cao hơn giá rao.")))+
   note(`Kết quả cố định trên 649 tin · MAE huấn luyện trung bình ${fmt(m.mae_train_mean_across_folds,2)} triệu, MAE gộp OOF ${fmt(m.mae,2)} triệu. Hai biểu đồ dưới dùng đầy đủ 5 phần đánh giá.`)+
   grid(section("MAE huấn luyện và đánh giá · triệu đồng",chart(["mae_train","mae"].map((k,i)=>({...bar(f.map(v=>"Phần "+v.phan),values(f,k),false,palette[i]),name:i?"Đánh giá":"Huấn luyện",hovertemplate:"%{x} · %{y:.2f}<extra>%{fullData.name}</extra>"})),{barmode:"group",showlegend:true},290)),
    section("Thay đổi MAE khi bỏ biến · triệu đồng",chart([{...bar(ab.map(r=>mapping[r.scenario.slice(8)]),values(ab,"delta"),true),text:ab.map(v=>sign(v.delta)),textposition:"outside",textfont:{color:token("ink")},cliponaxis:false}],{xaxis:{range:[-10,80]}},290)+hint("Giá trị dương cho biết sai số tăng khi bỏ biến. Các thay đổi không cộng dồn.")))+
   section("Tin và sai số ngoài tập huấn luyện",table(rows,8,true));
}

let lastKnownKm=66000;
function initCar(){
  const a=all.filter(r=>r.model===car.model);
  if(!a.some(r=>r.year===car.year))car.year=groups(a,"year")[0][1][0].year;
  const b=a.filter(r=>r.year===car.year);
  for(const k of ["variant","fuel_type"]){
    if(!b.some(r=>r[k]===car[k]&&(k==="variant"||r.variant===car.variant)))
      car[k]=groups(b.filter(r=>k==="variant"||r.variant===car.variant),k)[0][0];
  }
}
function prediction(){
  const a=all.filter(r=>r.model===car.model),b=a.filter(r=>r.year===car.year);
  const selectFor=(label,k,source)=>field(label,k,unique(source,k),car[k]);
  const form=`<form id="predict"><div class="fields">
    ${selectFor("Dòng xe","model",all)}${selectFor("Năm sản xuất","year",a)}
    ${selectFor("Phiên bản","variant",b)}${selectFor("Nhiên liệu","fuel_type",b.filter(r=>r.variant===car.variant))}
    ${selectFor("Khu vực","region",all)}${selectFor("Người bán","seller_type",all)}
    <label>Quãng đường (km)<input name="km" type="number" min="0" max="387000" required value="${car.km??""}" ${car.km==null?"disabled":""}></label>
    <label class="check"><input type="checkbox" name="missing" ${car.km==null?"checked":""}> Không rõ số km</label>
    </div><p class="muted">Tuổi xe ${2026-car.year} năm theo mốc 2026. Khi thiếu km, mô hình dùng trung vị đã học và cờ thiếu.</p>
    <button class="primary full" type="submit" ${pending?"disabled":""}>${icon("calculator")}${pending?"Đang tính…":"Dự đoán giá rao"}</button></form>`;
  const v=answer?.price, pp=prices(b),lo=q(pp,.25),hi=q(pp,.75),span=Math.max(1,Math.max(...pp,v??0)-Math.min(...pp,v??Infinity));
  const out=`<div class="prediction-car">${modelImage(car.model)}</div>
    <div class="center muted">Honda ${esc(car.model)} · ${car.year} · ${esc(car.variant)}</div>
    <div class="estimate" aria-live="polite">${v==null?"—":fmt(v,1)} <small>triệu đồng</small></div>
    <div class="center muted">${answer?.error?esc(answer.error):pending?"Đang tính giá rao…":v==null?"Nhập thông tin và bấm dự đoán":`${sign(v-med(b))} triệu so với trung vị nhóm`}</div>
    <div class="summary"><div>Trung vị<strong>${fmt(med(b),1)} tr</strong></div><div>Khoảng Q1–Q3<strong>${amount(lo)}–${amount(hi)} tr</strong></div><div>MAE nhóm<strong>${fmt(mae(b),2)} tr</strong></div></div>`;
  const compare=chart([{type:"histogram",x:pp,marker:{color:purple},nbinsx:12,hovertemplate:"%{x} · %{y} tin<extra></extra>"}],{bargap:.1,xaxis:{title:{text:"Giá rao (triệu đồng)"},range:[Math.min(...pp,v??Infinity)-span*.22,Math.max(...pp,v??0)+span*.22]},shapes:v==null?[]:[{type:"line",xref:"x",yref:"paper",x0:v,x1:v,y0:0,y1:1,line:{color:green,width:3}}]},220);
  const near=[...b].sort((x,y)=>(x.variant!==car.variant)-(y.variant!==car.variant)||(car.km==null?0:Math.abs((x.km_driven??Infinity)-car.km)-Math.abs((y.km_driven??Infinity)-car.km)));
  return grid(section("Thông tin xe",form),section("Giá rao ước tính",out,"","estimate-card"))+
    note(`Nhóm tham khảo gồm <b>${b.length} tin ${esc(car.model)} đời ${car.year}</b> trong toàn bộ dữ liệu. ${b.length<8?"Nhóm ít tin, hãy thận trọng khi so sánh. ":""}Q1–Q3 mô tả 50% giữa của giá rao. MAE là sai số OOF lịch sử của nhóm, không phải khoảng đảm bảo cho xe mới.`)+
    section("Phân phối giá nhóm tham khảo",compare,v==null?"":hint("Vạch xanh · Giá dự đoán"))+
    section("Tin cùng dòng và năm",table(near,8,true,true));
}
function simpleTable(labels,body){
  return `<div class="scroll"><table><thead><tr>${labels.map(l=>`<th>${l}</th>`).join("")}</tr></thead><tbody>${body.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>${body.length?"":hint("Không có nhóm đạt điều kiện.")}</div>`;
}
function table(a,n=8,scores=false,similar=false){
  const cols={model:"Dòng xe",year:"Năm SX",km_driven:"Số km",price:"Giá (triệu)",...(scores?{du_doan_trieu:"OOF (triệu)",err:"Sai số"}:{seller_type:"Người bán"})};
  let sorted=[...a];
  if(!similar||order!=="dong_csv")sorted.sort((x,y)=>{
    const u=x[order],v=y[order];if(u==null||v==null)return (u==null)-(v==null);
    return (reverse?-1:1)*(typeof u==="string"?u.localeCompare(v,"vi"):u-v);
  });
  if(offset>=sorted.length)offset=0;
  const body=sorted.slice(offset,offset+n).map(r=>`<tr class="${r.flag?"flagged":""}" data-act="detail:${r.dong_csv}"><td><div class="thumb">${modelImage(r.model)}<b>${esc(r.model)}</b></div></td><td>${r.year}</td><td>${fmt(r.km_driven)}</td><td class="price-cell">${fmt(r.price,1).replace(",0","")}</td>${scores?`<td>${fmt(r.du_doan_trieu,1)}</td><td>${sign(r.err)}</td>`:`<td><span class="badge ${r.seller_type==="Cá nhân"?"private":""}">${r.seller_type}</span></td>`}<td>${btn("detail:"+r.dong_csv,"","chevron-right","tiny","Chi tiết tin "+r.dong_csv)}</td></tr>`).join("");
  return `<div class="scroll"><table><thead><tr>${Object.entries(cols).map(([k,v])=>`<th><button data-act="sort:${k}">${v} ${icon(order===k?(reverse?"arrow-down":"arrow-up"):"chevrons-up-down",12)}</button></th>`).join("")}<th></th></tr></thead><tbody>${body}</tbody></table></div><div class="pager">${offset+1}–${Math.min(offset+n,a.length)} / ${a.length} tin ${offset?btn("offset:"+(offset-n),"","chevron-left","tiny","Trước"):""}${offset+n<a.length?btn("offset:"+(offset+n),"","chevron-right","tiny","Tiếp theo"):""}</div>`;
}
function detail(id){
  const r=all.find(v=>v.dong_csv===+id);
  modal("Honda "+r.model+" · "+r.year,`<div class="prediction-car">${modelImage(r.model)}</div>${simpleTable(["Thông tin","Giá trị"],[
    ["Giá rao",fmt(r.price,2)+" triệu"],["Dự đoán OOF",fmt(r.du_doan_trieu,2)+" triệu"],["Sai số dự đoán trừ giá",sign(r.err)+" triệu"],["Quãng đường",r.km_driven==null?"Thiếu":fmt(r.km_driven)+" km"],...Object.entries(categories).slice(1).map(([k,l])=>[l,r[k]]),["Số chỗ",r.seats],["Cờ rà soát",r.flag?"Có":"Không"],["Dòng CSV",r.dong_csv]])}${btn("use:"+id,"Dùng thông tin này để dự đoán","calculator","primary full")}`);
}
let listOpen=false;
function render(){
  const y=$("main")?.scrollTop||0;
  rows=page===5?all:all.filter(matches);plots=[];
  const chips=Object.entries(filters).filter(([k])=>!(page===3&&k==="seller_type"));
  const names={year:"Năm",price:"Giá",km_driven:"Km"};
  const filterChips=chips.map(([k,v])=>btn("drop:"+k,(k.endsWith("Min")||k.endsWith("Max")?names[k.slice(0,-3)]+(k.endsWith("Min")?" ≥ ":" ≤ "):"")+v,"x","chip")).join("");
  const body=page===5?prediction():!rows.length?section("Không có tin phù hợp",hint("Hãy nới khoảng giá hoặc bỏ bớt điều kiện lọc.")+btn("reset","Xóa bộ lọc","rotate-ccw","primary")):
    listOpen?section("Tất cả tin phù hợp",table(rows,12,true),btn("list","Quay lại","arrow-left","small")):[overview,priceAnalysis,factors,seller,performance][page]();
  app.innerHTML=`<header><div class="brand">${icon("aperture",30)}<strong>Honda<span>Insights</span></strong></div>
    ${btn("menu","","menu","mobile square","Menu")}
    <div class="tools">${page===5?"":`<form id="search">${icon("search",16)}<input type="search" placeholder="Tìm dòng xe, năm, khu vực…" aria-label="Tìm tin" value="${esc(query)}"><kbd>↵</kbd></form>`}
    ${btn("theme","",theme==="navy"?"sun":"moon","square",theme==="navy"?"Chuyển giao diện sáng":"Chuyển giao diện tối")}${btn("info","","circle-help","square","Thông tin dữ liệu")}${btn("export","","download","square","Xuất CSV")}<div class="avatar">DS</div></div></header>
    <div class="shell"><aside><div class="navlabel">PHÂN TÍCH</div>
    ${menu.map(([ico,l],i)=>(i===4?'<div class="navlabel gap">DỰ BÁO</div>':"")+btn("page:"+i,l,ico,page===i?"active":"")).join("")}
    <div class="aside-bottom">${btn("info","Nguồn dữ liệu","database")}<div class="status"><i></i> DS111 · UIT</div></div></aside>
    <main id="main"><div class="pagehead"><div><h1>${titles[page]}</h1><p>${page===5?"Random Forest · Huấn luyện trên 649 tin":`Honda đã qua sử dụng &nbsp;·&nbsp; ${rows.length} tin đăng`}</p></div>
    <div class="actions">${page===5?btn("resetcar","Nhập lại","rotate-ccw"):btn("filter","Bộ lọc"+(chips.length?" ("+chips.length+")":""),"sliders-horizontal")+btn("reset","","rotate-ccw","square","Đặt lại bộ lọc")}</div></div>
    ${page!==5&&(chips.length||query)?`<div class="chips">${filterChips}${query?btn("drop:query",query,"x","chip"):""}</div>`:""}
    ${body}<footer>DS111 · UIT &nbsp; / &nbsp; Giá rao, đơn vị triệu đồng &nbsp; / &nbsp; Ảnh minh họa từ Honda Việt Nam và ImageGen</footer></main></div>`;
  lucide.createIcons();
  plots.forEach(fn=>fn());
  $("main").scrollTop=y;
  if($("search")){
    const input=$("search").querySelector("input");
    $("search").onsubmit=e=>{e.preventDefault();query=input.value.trim();refresh()};
    input.onsearch=()=>{if(!input.value){query="";refresh()}};
  }
  if($("predict")){
    const form=$("predict");
    // Keep the input focused, but remove every result tied to the old mileage.
    form.elements.km.oninput=e=>{
      const input=e.target;
      car.km=input.value===""?"":input.valueAsNumber;
      if(input.validity.valid)lastKnownKm=car.km;
      const message=input.validity.valid?"Bấm dự đoán để cập nhật giá":"Nhập số km nguyên từ 0 đến 387.000 hoặc chọn Không rõ số km.";
      const estimate=document.querySelector(".estimate");
      estimate.nextElementSibling.textContent=message;
      if(answer || pending){
        answer=pending=null;
        estimate.innerHTML="— <small>triệu đồng</small>";
        form.querySelector("button").disabled=false;
        form.querySelector("button").textContent="Dự đoán giá rao";
        const chart=$("plot0");
        chart.closest(".panel").querySelector(".hint")?.remove();
        Plotly.relayout(chart,{shapes:[], "xaxis.autorange":true});
      }
    };
    form.onchange=e=>{
      const {name,value,checked}=e.target;
      if(name==="missing"){
        if(checked && form.elements.km.validity.valid)lastKnownKm=car.km;
        car.km=checked?null:lastKnownKm;
      }
      else if(name==="km"){car.km=value===""?"":+value;answer=null;pending=null;return}
      else car[name]=name==="year"?+value:value;
      answer=null;pending=null;initCar();offset=0;render();
    };
    form.onsubmit=e=>{
      e.preventDefault();if(pending)return;
      car.km=form.elements.missing.checked?null:+form.elements.km.value;
      pending=String(Date.now());answer=null;
      post("setComponentValue",{value:{id:pending,car:{...car}},dataType:"json"});render();
    };
  }
}
function refresh(){
  dialog.close();offset=0;hero=0;order="dong_csv";reverse=false;
  if($("main"))$("main").scrollTop=0;
  render();
}
function select(k,v){filters[k]=v;refresh()}
function download(){
  const source=page===5?all.filter(r=>r.model===car.model&&r.year===car.year):rows;
  if(!source.length)return toast("Không có dữ liệu để xuất");
  const keys=Object.keys(source[0]);
  const csv=[keys.join(","),...source.map(r=>keys.map(k=>'"'+String(r[k]??"").replaceAll('"','""')+'"').join(","))].join("\r\n");
  const link=document.createElement("a");link.href=URL.createObjectURL(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}));
  link.download="Honda_DS111_"+source.length+"_tin.csv";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
}
document.addEventListener("click",e=>{
  const el=e.target.closest("[data-act]");
  if(!el){if(e.target===dialog){const box=dialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()};return}
  const [act,k,v]=el.dataset.act.split(":");
  switch(act){
    case "theme":
      theme=theme==="navy"?"light":"navy";
      try{localStorage.setItem("honda-theme",theme)}catch{}
      document.documentElement.dataset.theme=theme;themeColors();render();break;
    case "menu":document.querySelector("aside").classList.toggle("open");break;
    case "page":page=+k;listOpen=false;refresh();break;
    case "close":dialog.close();break;
    case "filter":filterDialog();break;
    case "reset":filters={};query="";refresh();break;
    case "drop":if(k==="query")query="";else delete filters[k];refresh();break;
    case "sel":select(k,v);break;
    case "next":hero++;render();break;
    case "prev":hero--;render();break;
    case "tab":tab=k;render();break;
    case "flags":showFlags=!showFlags;render();break;
    case "list":listOpen=!listOpen;refresh();break;
    case "detail":detail(k);break;
    case "sort":reverse=order===k?!reverse:false;order=k;offset=0;render();break;
    case "offset":offset=+k;render();break;
    case "export":download();break;
    case "png":{
      const target=$(k);
      Plotly.relayout(target,{paper_bgcolor:token("panel")}).then(()=>Plotly.downloadImage(target,{format:"png",scale:2,filename:"Honda_"+k})).finally(()=>Plotly.relayout(target,{paper_bgcolor:"transparent"}));
      break;
    }
    case "resetcar":lastKnownKm=66000;car={model:"City",year:2021,region:"Tp Hồ Chí Minh",seller_type:"Cá nhân",km:66000};pending=answer=null;initCar();refresh();break;
    case "use":{
      const r=all.find(x=>x.dong_csv===+k);
      lastKnownKm=r.km_driven??66000;
      car={model:r.model,year:r.year,km:r.km_driven,variant:r.variant,region:r.region,seller_type:r.seller_type,fuel_type:r.fuel_type};
      answer=pending=null;page=5;listOpen=false;refresh();break;
    }
    case "info":modal("Dữ liệu và phương pháp",`<article><h3>Phạm vi nghiên cứu</h3><p>717 dòng ban đầu, bỏ 60 tin xe mới và 8 dòng trùng hoàn toàn. Còn 649 tin xe cũ, gồm 614 tin có km và 17 tin cần rà soát. Một tin chưa chắc là một xe duy nhất.</p>
    <p>Giá rao tính bằng triệu đồng. Chưa xác minh nguồn tin, thời điểm thu thập hay giá giao dịch. Tuổi xe tính bằng 2026 trừ năm sản xuất.</p>
    <h3>Hướng dẫn sử dụng</h3><p>Nhập từ khóa rồi nhấn Enter, chọn cột hoặc phân đoạn biểu đồ để lọc. Nhấn vào tin để xem chi tiết. Nút tải xuống xuất CSV theo lựa chọn. Ở trang dự đoán, tệp xuất gồm các tin cùng dòng và năm.</p>
    <h3>Đánh giá và dự đoán</h3><p>Notebook 03 đánh giá chéo 5 phần theo nhóm đầu vào. Giá OOF của từng tin đến từ mô hình chưa học tin đó. Form dự đoán dùng mô hình riêng đã học toàn mẫu.</p>
    <h3>Ảnh minh họa</h3><p>Ảnh từ Honda Việt Nam và ảnh do ImageGen tạo hoặc tách nền chỉ minh họa dòng xe, có thể khác đời, màu và phiên bản trong tin.</p></article>`);break;
  }
});
