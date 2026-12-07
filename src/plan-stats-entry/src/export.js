const fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
const head=html.slice(0,html.indexOf('</head>'));
const script=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const document={getElementById:()=>({}),querySelectorAll:()=>[]};
const api=new Function('document',script+';return {phone,features};')(document);
const {phone,features}=api;
const css=`<style>
body{background:#fff;padding:40px;display:flex;gap:60px;align-items:flex-start}
.phone-box{width:393px;height:auto}
.phone{transform:none!important;position:relative!important;border-radius:0!important;box-shadow:none!important;height:auto!important;min-height:852px}
.phone.fixed{height:852px!important}
.screens{position:relative!important}
.screen{transition:none!important;position:relative!important;overflow:visible!important;transform:none!important;opacity:1!important}
.phone.fixed .screens{position:absolute!important;inset:0}.phone.fixed .screen{position:absolute!important;inset:0;overflow:hidden!important}
.phone.open .screen.settings{display:none}
.phone:not(.open) .screen.sub{display:none}
.navbar{position:relative!important}
*{animation:none!important;transition:none!important}
.sheet .prog i{width:38%}
.sheet .vid .kb{inset:0}
</style>`;
const f=features[0];
let p1=phone({entry:'A'});
let p2=phone({startOpen:true});
let p3=phone({startOpen:true}).replace('class="phone open"','class="phone open fixed sheet-open"').replace('<p data-sd></p>',`<p data-sd>${f.d}</p>`);
const out=`${head}${css}</head><body>${p1}${p2}${p3}</body></html>`;
fs.writeFileSync(process.argv[3],out);console.log(out.length);
