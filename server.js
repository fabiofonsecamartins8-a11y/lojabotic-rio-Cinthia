const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { URL } = require("url");

const ROOT=__dirname, PUBLIC=path.join(ROOT,"public"), DATA=path.join(ROOT,"data"), PRODUCTS=path.join(DATA,"products.json"), ORDERS=path.join(DATA,"orders.json");
const PORT=process.env.PORT||3000, ADMIN_PASSWORD=process.env.ADMIN_PASSWORD||"";
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".json":"application/json; charset=utf-8",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml"};
function read(file,fallback){try{return JSON.parse(fs.readFileSync(file,"utf8"));}catch{return fallback;}}
function write(file,data){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(data,null,2));}
function send(res,status,data){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(data));}
function body(req){return new Promise((resolve,reject)=>{let raw="";req.on("data",c=>{raw+=c;if(raw.length>1e6)reject(new Error("Corpo muito grande"));});req.on("end",()=>{try{resolve(JSON.parse(raw||"{}"));}catch{reject(new Error("JSON inválido"));}});req.on("error",reject);});}
function safeEqual(a,b){const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,"http://localhost");
  try{
    if(req.method==="GET"&&url.pathname==="/healthz")return send(res,200,{ok:true});
    if(req.method==="GET"&&url.pathname==="/api/products")return send(res,200,read(PRODUCTS,[]));
    if(req.method==="POST"&&url.pathname==="/api/orders"){
      const input=await body(req), customer=input.customer||{}, items=input.items||[];
      const required=["name","email","phone","zip","number","street","district","city","state"];
      if(required.some(k=>!String(customer[k]||"").trim()))return send(res,400,{error:"Preencha todos os campos obrigatórios."});
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email))return send(res,400,{error:"E-mail inválido."});
      if(!Array.isArray(items)||!items.length||items.length>50)return send(res,400,{error:"Carrinho vazio ou inválido."});
      const catalog=read(PRODUCTS,[]), normalized=[];
      for(const item of items){const p=catalog.find(x=>x.id===item.id),qty=Math.floor(Number(item.quantity));if(!p||!Number.isInteger(qty)||qty<1||qty>99)return send(res,400,{error:"Produto ou quantidade inválida."});normalized.push({id:p.id,name:p.name,price:p.price,quantity:qty});}
      const order={id:"CB-"+Date.now().toString(36).toUpperCase()+crypto.randomBytes(2).toString("hex").toUpperCase(),createdAt:new Date().toISOString(),customer,items:normalized,total:normalized.reduce((s,i)=>s+i.price*i.quantity,0),status:"Recebido",trackingCode:""};
      const orders=read(ORDERS,[]);orders.push(order);write(ORDERS,orders);
      return send(res,201,{orderId:order.id,status:order.status,total:order.total});
    }
    if(req.method==="GET"&&url.pathname.startsWith("/api/orders/")){
      const id=decodeURIComponent(url.pathname.split("/").pop()),email=(url.searchParams.get("email")||"").toLowerCase();
      const order=read(ORDERS,[]).find(o=>o.id===id&&o.customer.email.toLowerCase()===email);
      if(!order)return send(res,404,{error:"Pedido não encontrado. Confira o número e o e-mail."});
      return send(res,200,{orderId:order.id,status:order.status,trackingCode:order.trackingCode||""});
    }
    if(url.pathname.startsWith("/api/admin")){
      if(!ADMIN_PASSWORD)return send(res,503,{error:"Configure ADMIN_PASSWORD no ambiente de hospedagem antes de usar o painel."});
      const token=req.headers["x-admin-password"]||"";
      if(!safeEqual(token,ADMIN_PASSWORD))return send(res,401,{error:"Senha administrativa incorreta."});
      if(req.method==="GET"&&url.pathname==="/api/admin/orders")return send(res,200,read(ORDERS,[]).reverse());
      if(req.method==="PATCH"&&url.pathname.startsWith("/api/admin/orders/")){
        const id=decodeURIComponent(url.pathname.split("/").pop()),data=await body(req),orders=read(ORDERS,[]),o=orders.find(x=>x.id===id);
        if(!o)return send(res,404,{error:"Pedido não encontrado."});
        if(data.status)o.status=String(data.status).slice(0,60);if(data.trackingCode!==undefined)o.trackingCode=String(data.trackingCode).slice(0,100);
        write(ORDERS,orders);return send(res,200,{ok:true});
      }
      return send(res,404,{error:"Rota administrativa não encontrada."});
    }
    if(req.method==="GET"){
      let pathname;try{pathname=decodeURIComponent(url.pathname);}catch{return send(res,400,{error:"URL inválida."});}
      if(pathname==="/")pathname="/index.html";
      const target=path.resolve(PUBLIC,"."+pathname);
      if(!target.startsWith(PUBLIC+path.sep))return send(res,403,{error:"Acesso negado."});
      fs.readFile(target,(err,content)=>{if(err){res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"});return res.end("Arquivo não encontrado");}res.writeHead(200,{"Content-Type":mime[path.extname(target)]||"application/octet-stream","X-Content-Type-Options":"nosniff"});res.end(content);});
      return;
    }
    send(res,404,{error:"Não encontrado."});
  }catch(e){console.error(e);send(res,500,{error:"Erro interno do servidor."});}
});
server.listen(PORT,()=>console.log(`Cinthia Beauty disponível na porta ${PORT}`));