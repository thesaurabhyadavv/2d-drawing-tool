const canvas=document.getElementById("drawingCanvas");
const ctx=canvas.getContext("2d");
const toolButtons=document.querySelectorAll(".tool");
const currentToolText=document.getElementById("currentTool");
const statusText=document.getElementById("statusText");
const deleteBtn=document.getElementById("deleteBtn");
const exportBtn=document.getElementById("exportBtn");
const undoBtn=document.getElementById("undoBtn");
const redoBtn=document.getElementById("redoBtn");
const pngBtn=document.getElementById("pngBtn");

let shapes=[],selectedShape=null,currentTool="select",isDrawing=false,isMoving=false;
let startPoint=null,currentPoint=null,dragOffsetX=0,dragOffsetY=0;
let history=[],redoStack=[];

function resizeCanvas(){
  const r=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
  canvas.width=r.width*dpr;canvas.height=r.height*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);render();
}
window.addEventListener("resize",resizeCanvas);

function getMousePosition(e){
  const r=canvas.getBoundingClientRect();
  return{x:e.clientX-r.left,y:e.clientY-r.top};
}
function distance(x1,y1,x2,y2){return Math.hypot(x2-x1,y2-y1)}

toolButtons.forEach(button=>button.addEventListener("click",()=>{
  toolButtons.forEach(b=>b.classList.remove("active"));button.classList.add("active");
  currentTool=button.dataset.tool;
  currentToolText.textContent=currentTool.charAt(0).toUpperCase()+currentTool.slice(1);
  selectedShape=null;canvas.style.cursor=currentTool==="select"?"default":"crosshair";
  statusText.textContent=currentTool==="select"?"Select a shape":`Draw a ${currentTool}`;render();
}));

canvas.addEventListener("mousedown",e=>{
  const p=getMousePosition(e);
  if(currentTool==="select"){
    selectedShape=findShapeAtPoint(p);
    if(selectedShape){isMoving=true;const c=getShapeCenter(selectedShape);dragOffsetX=p.x-c.x;dragOffsetY=p.y-c.y;statusText.textContent="Moving shape"}
    else statusText.textContent="No shape selected";
    render();return;
  }
  isDrawing=true;startPoint=p;currentPoint=p;statusText.textContent=`Drawing ${currentTool}`;render();
});

canvas.addEventListener("mousemove",e=>{
  const p=getMousePosition(e);
  if(isMoving&&selectedShape){moveShapeTo(selectedShape,p);render();return}
  if(isDrawing){currentPoint=p;render()}
});

canvas.addEventListener("mouseup",e=>{
  const p=getMousePosition(e);
  if(isMoving){isMoving=false;statusText.textContent="Shape moved";render();return}
  if(!isDrawing)return;
  currentPoint=p;const shape=createShape(currentTool,startPoint,currentPoint);
  if(shape&&isValidShape(shape)){saveHistory();shapes.push(shape);selectedShape=shape;statusText.textContent=`${currentTool} created`}
  else statusText.textContent="Shape too small";
  isDrawing=false;startPoint=null;currentPoint=null;render();
});

canvas.addEventListener("mouseleave",()=>{if(isMoving)isMoving=false});

function createShape(type,s,e){
  if(type==="line")return{type:"line",x1:s.x,y1:s.y,x2:e.x,y2:e.y};
  if(type==="rectangle")return{type:"rectangle",x:Math.min(s.x,e.x),y:Math.min(s.y,e.y),width:Math.abs(e.x-s.x),height:Math.abs(e.y-s.y)};
  if(type==="circle")return{type:"circle",cx:s.x,cy:s.y,r:distance(s.x,s.y,e.x,e.y)};
  return null;
}
function isValidShape(s){
  if(s.type==="line")return distance(s.x1,s.y1,s.x2,s.y2)>=2;
  if(s.type==="rectangle")return s.width>=2&&s.height>=2;
  if(s.type==="circle")return s.r>=2;
  return false;
}
function render(){
  const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);
  shapes.forEach(s=>drawShape(s,s===selectedShape,false));
  if(isDrawing&&startPoint&&currentPoint){
    const preview=createShape(currentTool,startPoint,currentPoint);
    if(preview){drawShape(preview,false,true);drawLiveDimensions(preview,currentPoint)}
  }
}
function drawShape(shape,selected=false,preview=false){
  ctx.save();ctx.lineWidth=selected?3:2;ctx.strokeStyle=selected?"#2563eb":"#111827";
  if(preview){ctx.setLineDash([7,5]);ctx.strokeStyle="#2563eb"}
  ctx.beginPath();
  if(shape.type==="line"){ctx.moveTo(shape.x1,shape.y1);ctx.lineTo(shape.x2,shape.y2)}
  if(shape.type==="rectangle")ctx.rect(shape.x,shape.y,shape.width,shape.height);
  if(shape.type==="circle")ctx.arc(shape.cx,shape.cy,shape.r,0,Math.PI*2);
  ctx.stroke();ctx.restore();
  if(!preview)drawPersistentDimensions(shape);
  if(selected)drawSelectionBox(shape);
}
function drawSelectionBox(shape){
  const b=getBoundingBox(shape);if(!b)return;
  ctx.save();ctx.strokeStyle="#2563eb";ctx.lineWidth=1;ctx.setLineDash([4,4]);
  ctx.strokeRect(b.x-5,b.y-5,b.width+10,b.height+10);ctx.restore();
}
function getBoundingBox(s){
  if(s.type==="line")return{x:Math.min(s.x1,s.x2),y:Math.min(s.y1,s.y2),width:Math.abs(s.x2-s.x1),height:Math.abs(s.y2-s.y1)};
  if(s.type==="rectangle")return{x:s.x,y:s.y,width:s.width,height:s.height};
  if(s.type==="circle")return{x:s.cx-s.r,y:s.cy-s.r,width:s.r*2,height:s.r*2};
  return null;
}
function getShapeCenter(s){
  if(s.type==="line")return{x:(s.x1+s.x2)/2,y:(s.y1+s.y2)/2};
  if(s.type==="rectangle")return{x:s.x+s.width/2,y:s.y+s.height/2};
  return{x:s.cx,y:s.cy};
}
function moveShapeTo(s,p){
  const c=getShapeCenter(s),dx=p.x-dragOffsetX-c.x,dy=p.y-dragOffsetY-c.y;
  if(s.type==="line"){s.x1+=dx;s.y1+=dy;s.x2+=dx;s.y2+=dy}
  if(s.type==="rectangle"){s.x+=dx;s.y+=dy}
  if(s.type==="circle"){s.cx+=dx;s.cy+=dy}
}
function findShapeAtPoint(p){
  for(let i=shapes.length-1;i>=0;i--)if(isPointInsideShape(p,shapes[i]))return shapes[i];
  return null;
}
function isPointInsideShape(p,s){
  const t=8;
  if(s.type==="rectangle")return p.x>=s.x-t&&p.x<=s.x+s.width+t&&p.y>=s.y-t&&p.y<=s.y+s.height+t;
  if(s.type==="circle")return distance(p.x,p.y,s.cx,s.cy)<=s.r+t;
  if(s.type==="line"){
    const len=distance(s.x1,s.y1,s.x2,s.y2);if(!len)return false;
    const d=Math.abs((s.y2-s.y1)*p.x-(s.x2-s.x1)*p.y+s.x2*s.y1-s.y2*s.x1)/len;
    return d<=t&&p.x>=Math.min(s.x1,s.x2)-t&&p.x<=Math.max(s.x1,s.x2)+t&&p.y>=Math.min(s.y1,s.y2)-t&&p.y<=Math.max(s.y1,s.y2)+t;
  }
  return false;
}
function drawLiveDimensions(s,p){
  let text="";
  if(s.type==="line")text=`Length: ${distance(s.x1,s.y1,s.x2,s.y2).toFixed(2)} px`;
  if(s.type==="rectangle")text=`W: ${s.width.toFixed(2)} × H: ${s.height.toFixed(2)} px`;
  if(s.type==="circle")text=`Radius: ${s.r.toFixed(2)} px`;
  drawLabel(text,p.x+12,p.y-12,"#111827","#2563eb");
}
function drawPersistentDimensions(s){
  let text="",x=0,y=0;
  if(s.type==="line"){text=`L: ${distance(s.x1,s.y1,s.x2,s.y2).toFixed(2)} px`;x=(s.x1+s.x2)/2;y=(s.y1+s.y2)/2-10}
  if(s.type==="rectangle"){text=`${s.width.toFixed(2)} × ${s.height.toFixed(2)} px`;x=s.x+s.width/2;y=s.y+s.height+20}
  if(s.type==="circle"){text=`R: ${s.r.toFixed(2)} px`;x=s.cx;y=s.cy-s.r-10}
  ctx.save();ctx.font="12px Arial";ctx.fillStyle="#374151";ctx.textAlign="center";ctx.fillText(text,x,y);ctx.restore();
}
function drawLabel(text,x,y,textColor,borderColor){
  ctx.save();ctx.font="13px Arial";const w=ctx.measureText(text).width+14,h=28;
  ctx.fillStyle="#fff";ctx.strokeStyle=borderColor;ctx.lineWidth=1;ctx.fillRect(x,y-h,w,h);ctx.strokeRect(x,y-h,w,h);
  ctx.fillStyle=textColor;ctx.textAlign="left";ctx.fillText(text,x+7,y-9);ctx.restore();
}
function saveHistory(){
  history.push(JSON.stringify(shapes));redoStack=[];
  if(history.length>50)history.shift();
}
function restoreShapes(data){shapes=JSON.parse(data);selectedShape=null;render()}
deleteBtn.addEventListener("click",deleteSelectedShape);
function deleteSelectedShape(){
  if(!selectedShape){statusText.textContent="No shape selected";return}
  const i=shapes.indexOf(selectedShape);
  if(i!==-1){saveHistory();shapes.splice(i,1);selectedShape=null;statusText.textContent="Shape deleted";render()}
}
document.addEventListener("keydown",e=>{
  if(e.key==="Delete"||e.key==="Backspace")deleteSelectedShape();
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();undoBtn.click()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="y"){e.preventDefault();redoBtn.click()}
});
undoBtn.addEventListener("click",()=>{
  if(!history.length){statusText.textContent="Nothing to undo";return}
  redoStack.push(JSON.stringify(shapes));restoreShapes(history.pop());statusText.textContent="Undo successful";
});
redoBtn.addEventListener("click",()=>{
  if(!redoStack.length){statusText.textContent="Nothing to redo";return}
  history.push(JSON.stringify(shapes));restoreShapes(redoStack.pop());statusText.textContent="Redo successful";
});
exportBtn.addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({shapes},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="drawing.json";a.click();URL.revokeObjectURL(a.href);
  statusText.textContent="Drawing exported";
});
pngBtn.addEventListener("click",()=>{
  const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download="drawing.png";a.click();statusText.textContent="PNG exported";
});
resizeCanvas();
