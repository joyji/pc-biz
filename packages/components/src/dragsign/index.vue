<template>
   <div class="ui-h100">
        <div class="sign_warp"> 
          <div class="sign_zoom" v-if="state.isView">
              <div class="box"> 
                <span class="btnZoom zoomin" @click="zoomIn">缩小</span>
                <span class="btnZoom zoomout" @click="zoomOut">放大</span>
              </div>           
          </div>           
            <div class="sign_left" v-if="!state.isView" :id="'roleList'+state.id">                
              <ul id='roleList' class="roleList">                             
                  <li v-for="(item,roleIndex) in state.roleList">    
                      <div class='roleInfo' >
                        <span class='blueIco'></span>
                        <span class='roleName'>{{item.signerAs+'：'+item.signerName}}</span>
                      </div>
                      <div class='signBox' v-if="item.signerConfig && item.signerConfig.length>0">                                                             
                        <div v-for="signer in item.signerConfig">                                                
                            <div v-if="signer.signPointType!='date'" class='dragArea' draggable="true" @dragstart="_ondragstart($event, { ...signer,signerAs:item.signerAs,signerName:item.signerName,contractDocSignatoryId:item.contractDocSignatoryId,stampType:item.signPointType,signPointType:signer.signPointType,roleIndex:roleIndex,signType:item.signType})">
                                {{getSignText(signer.signPointType)}}
                            </div>    
                          </div>                                        
            
                          <div class='dragArea' draggable="true" @dragstart="_ondragstart($event, { signerAs:item.signerAs,signerName:item.signerName,signPointType:'date',contractDocSignatoryId:item.contractDocSignatoryId,stampType:item.signPointType,roleIndex:roleIndex,signType:item.signType})">
                                {{getSignText('date')}}
                          </div>    
                      </div>
                    </li>                  
              </ul>
              <div class='seal-btn-wrapper'>
                <button type='button' class='btn btn-danger' @click="submitSign">确认签章位置</button>
              </div> 
            </div>                    
          <div :class='[ state.isView ?"sign_content full" : "sign_content"]' :id="'signContainer'+state.id">
          </div>

        </div>
      </div>     
</template>

<script setup lang="jsx">

import {h, nextTick, render,watch,useAttrs} from 'vue';
import Icon from '../../src/icon'
import {utils,cache} from'@amix/tools'; 

const COMPONENT_NAME = 'RoDragSign' 
defineOptions({
  name: COMPONENT_NAME,
})

const props=defineProps({
   //文档二进制数据流的请求地址
  pdfUrl: {
    type:String,    
  },
  //左侧角色列表
  roleList:{
    type:Array
  },
  //是否只读
  isView:{
    type:Boolean
  },
  //签章位置数据，用于编辑和预览
  posBean:{
    type:Array
  },
  //pdf 文档ID
  contractDocumentId:{
    type:String, 
    required:true
  },
  //Y:自定义上传,N合同模板生成的文件
  custUpload:{
    type:String,
    required:true
  },
  //应用场景：使用指定的回写计算方式展示签章，该字段仅用于前端不入库。不指定该值的时候，默认按照signType回写【合同由模板生成，签章是手动拖拽，此时回写方式指定为5：供应商合作签约流程】
  reWriteMode:{
    type:Number
  }
})
const attrs = useAttrs()
const  _this  = getCurrentInstance().proxy;

const cMapUrl=location.origin+'/js/pdfjs3.9/web/cmaps/';
const isCompressed=false;
_this.id=Math.uuid();
const PageViewMarginTop=27;//pageView 的marginTop

const state=reactive({
  ...props,
  keywordBeans:[],//关键字定位的位置数据
  singleBeans:[],//单页签的位置数组
  multipleBeans:[],//多页签的位置数组
  id:_this.id,
  __id:attrs.preId,
  scale:1,
  zoomOutCount:0,
  pageTopHeight:0,//页面顶部的距离(头部系统菜单+间距+tab菜单的高度之和)
  hasComment:false,//是否包含批注（如果存在批注，X轴需要增加150px的回写偏差，仅针对关键字签章）
});
//签章的宽度和高度
const sWidth=124;//136;    
const sHeight=94//60+34;
const sHeight_header=60;

//时间戳的宽度和高度
const sWidth_date=78;//
const sHeight_date=20;//20+34;
const sHeight_date_header=20;

  // 解析pdf
  const rendererPdf = ()=>{                     
    if(!pdfjsLib) return;

    let loadingTask = pdfjsLib.getDocument({
      url:state.pdfUrl,
      httpHeaders:{
        'X-SESSION-TOKEN': cache.getSessionId(),
        "withCredentials": true
      }
    });
    // 解析pdf
    loadingTask.promise.then(async (pdf)=> {
      console.log('PDF loaded');
      //设置pdf文本字体，避免特殊字体报错或者警告而无法展示
      pdf._transport.cMapReaderFactory.baseUrl=cMapUrl;
      pdf._transport.cMapReaderFactory.isCompressed=isCompressed;

      let numPages=pdf.numPages;//pdf 文档的总页数
      // 遍历 pdf.numPages， 调用 renderer(pdf, n) 获取多文档展示        
      for(let index = 1; index <= numPages; index++) {                        
          addCanvasToPage(index);//创建canvas,并放到网页上
          nextTick(()=>{
            renderPdfToCanvas(pdf, index);//把当前pdf页渲染到当前canvas上,包括渲染签章
          })
      }
    }, (reason) =>{
        // PDF loading error
        console.error(reason);
        alert('PDF文件加载失败，请检查文件是否存在。');
    });
  }

  //把canvas放到页面
  const addCanvasToPage=(pageNumber)=>{
    //创建一个容器用于存放需要动态渲染的组件
    let son = document.createElement('div');
    //把容器插入到指定的位置
    document.querySelector(`#signContainer${_this.id}`).append(son); 
    
    //构造需要动态展示的组件 div
    let vNode= h('div',
                {id:`pageView_${_this.id}_${pageNumber}`,class:'pageView',
                  onDrop:(e)=>{_ondrop(e,pageNumber)},
                  ondragover:(e)=>{_ondragover(e)},
                  style:{ width:'100vw !important',height:'100vh !important' ,position:'relative'}
                },
                h('canvas',{id:'pageCanvas_' + pageNumber,class:'pageCanvas',style:{position:'relative'}})
              )

    //使用render函数把组件挂载到容器上,第一个参数是我们使用h函数创造的VNode,//第二个参数是需要挂载的位置
    render(vNode,son);
  }
  //渲染自定义上传的签章(支持印章回写)
  const drawSeal = (pageNumber, pageViewOffsetHeight,pageViewOffsetLeft)=>{
    if(state.custUpload=='Y'){//自定义上传的文件,按照原逻辑加载签章
      if(state.posBean && state.posBean.length){
        let items=state.posBean.filter(it=>it.posPage==pageNumber);   

        if(items && items.length==0) return;

        state.posBean=state.posBean.filter(it=>it.posPage!=pageNumber); //先清理掉

        let i=0; 
        for (const item of items) {  
          let width= sWidth;
          let height=sHeight;
          if(item.signPointType=='date'){
            width=sWidth_date;
            height=sHeight_date;
            //回写处理：时间回写戳特殊处理【因与E签宝签约页面产生的偏差，因此单独处理入库数据和回写页面的数据】
            item.offsetX=item.offsetX+58;
            item.offsetY=item.offsetY-25;
          }
          else{
            item.offsetX=item.offsetX-12;
            item.offsetY=item.offsetY+12;
          }
          if(!item.width) item.width=width;
          if(!item.height) item.height=height;
          if(!item.id) item.id=i+"_"+item.posPage;//id 用于回写到页面，作为domId，方便定位到该dom和删除			
          item.skin=getSignColor(item.roleIndex);
         
          drawSealToPage(item, pageViewOffsetHeight,pageViewOffsetLeft);//印章回写
          i++;
        }

        state.posBean=[...state.posBean,...items];//把计算后的位置放进来
      }
    }
  }

  let hasDrawKeywordSign=false;
  //渲染印章(按照关键字)
  const drawKeywordSeal = ( pageViewOffsetHeight,pageViewOffsetLeft)=>{
    if(state.custUpload=='N'){//合同模板生成的合同文件
      // if(hasDrawKeywordSign){return;}
        let i=0; 
        let items=state.keywordBeans;//.filter(it=>it.posPage==pageNumber);   
        console.log('渲染关键字：',items);
          for(const item of items) { 
            if(!item.width) item.width=sWidth;
            if(!item.height) item.height=sHeight;
            if(!item.id) item.id=i+"_"+item.posPage+'_keyword';//id 用于回写到页面，作为domId，方便定位到该dom和删除		
            item.skin=getSignColor(item.roleIndex);		
            if($(`#drag${item.id}`).length==0){
              drawSealToPage(item, pageViewOffsetHeight,pageViewOffsetLeft);//印章回写              
            }
            i++;
        }       
        // hasDrawKeywordSign=true;   
    } 
  }

  let hasDrawSingleSeal=false;
  //渲染印章(按照单页签)
  const drawSingleSeal = ( pageViewOffsetHeight,pageViewOffsetLeft)=>{
    if(state.custUpload=='N'){//合同模板生成的合同文件
      if(hasDrawSingleSeal){return;}
        let i=0; 
        let items=state.singleBeans;
          for(const item of items) { 
            if(!item.width) item.width=sWidth;
            if(!item.height) item.height=sHeight;
            if(!item.id) item.id=i+"_"+item.posPage+'_single';//id 用于回写到页面，作为domId，方便定位到该dom和删除				
            item.skin=getSignColor(item.roleIndex);
            if($(`#drag${item.id}`).length==0){
              drawSealToPage(item, pageViewOffsetHeight,pageViewOffsetLeft);//印章回写              
            }
            i++;
        }       
        hasDrawSingleSeal=true;   
    } 
  }

  let hasDrawMultipleSeal=false;
  //渲染印章(按照多页签)
  const drawMultipleSeal = ( pageViewOffsetHeight,pageViewOffsetLeft)=>{
    if(state.custUpload=='N'){//合同模板生成的合同文件
      if(hasDrawMultipleSeal){return;}
        let i=0; 
        let items=state.multipleBeans;
          for(const item of items) { 
            if(!item.width) item.width=sWidth;
            if(!item.height) item.height=sHeight;
            if(!item.id) item.id=i+"_"+item.posPage+'_multiple';//id 用于回写到页面，作为domId，方便定位到该dom和删除		
            item.skin=getSignColor(item.roleIndex);		
            if($(`#drag${item.id}`).length==0){
              drawSealToPage(item, pageViewOffsetHeight,pageViewOffsetLeft);//印章回写              
            }
            i++;
        }       
        hasDrawMultipleSeal=true;   
    } 
  }


  //解析页码数据,格式如:1,3,5-7,9
  const getPageNums = (page) => {
    let result=[];
    if(page){
      let numArr=page.split(',');
      const reg=/^(\d+)-(\d+)$/;//匹配区间x-y

      numArr.forEach(numStr => {        
        const matchArr=numStr.match(reg);
        if(matchArr){
          const start=parseInt(matchArr[1]);
          const end=parseInt(matchArr[2]);
          for (let i = start; i <end; i++) {
            result.push(parseInt(i));
          }
        }
        else{
          const regNum =/^\d+$/;//正整数才加到数组中
          if(regNum.test(numStr)){
            result.push(parseInt(numStr));
          }
        }
      });
    }
    return result;
  }

  // 新增印章dom（印章+时间戳，2个同时放到页面）
  const drawSealToPage = function(dragData,pageViewOffsetHeight,pageViewOffsetLeft){    
    let header_height=sHeight_header;//设置为签章的高度
    dragData.height=sHeight;
    dragData.width=sWidth;
    let isDateSign=dragData.signPointType=='date';//是否是时间戳

    //日期签章高度调小
    if(isDateSign){
      dragData.height=sHeight_date;
      dragData.width=sWidth_date;
      header_height=sHeight_date_header;
    }

    //角色信息的通用样式
    let roleInfoStyle={top: +header_height+'px',left: '0px'};

    //计算签章的位置
    let left=0;
    let top=0;

    let dyHeight=(pageViewOffsetHeight - pageViewOffsetHeight/state.scale)/2;//缩放之后，与标准scale=1的高度之差
    let dyLeft=(pageViewOffsetLeft - pageViewOffsetLeft/state.scale);//缩放之后，与标准scale=1横向坐标之差

    //0-不限(需用户手动拖拽印章完成签署，自动签署不支持)、1-单页签、2-多页签、3-骑缝章、4 关键字签
    if(dragData.signType>0){//1-单页签、2-多页签、3-骑缝章、4 关键字签.  关键字1,单页签2,多页签3
        dragData.offsetX=dragData.offsetX||0;//x 和 y是坐标定位,offsetX ,offsetY 是x,y的相对偏移量
        dragData.offsetY=dragData.offsetY||0;

        //1-单页签、2-多页签：计算绝对位置
        if(dragData.signType==1 || dragData.signType==2){//1-单页签 ,合同模板定义的单页签
          if(isDateSign){
            left=dragData.x+dragData.offsetX*state.scale;
            top=pageViewOffsetHeight-dragData.y-dragData.offsetY-21;
            if(state.reWriteMode==5){
              left=dragData.x+dragData.offsetX*state.scale+8;
              top=pageViewOffsetHeight-dragData.y-dragData.offsetY-25;
            } 
          }else{ 
            left=dragData.x+dragData.offsetX*state.scale-30;
            top=pageViewOffsetHeight-dragData.y-dragData.offsetY-47;
            //合同模板生成的文件，且指定回写模式为5
            if(state.reWriteMode==5){
              left=dragData.x+dragData.offsetX*state.scale-63;
              top=pageViewOffsetHeight-dragData.y-dragData.offsetY-62;
            } 
          }
        }
        else if(dragData.signType==4){//按照关键字定位,计算相对位置(相对于关键字居中)            
            if(isDateSign){
              left=dragData.x- (dragData.width/2)+dragData.offsetX*state.scale+22;//容器右边padding 18 ，22px：与E签宝的X轴的偏差
              top= pageViewOffsetHeight-dragData.y-dragData.offsetY- dragData.height/2-17-dyHeight+10;// 角色div高度的一半:17       
            }else{                           
              // left=dragData.x- (dragData.width/2)+18+dragData.offsetX*state.scale;//容器右边padding 18 ，22px：与E签宝的X轴的偏差
              left=dragData.x+dragData.offsetX*state.scale-dragData.width/2;//容器右边padding 18 ，22px：与E签宝的X轴的偏差
              top= pageViewOffsetHeight-dragData.y-dragData.offsetY- dragData.height/2-17-dyHeight;// 角色div高度的一半:17       
            }    
        }        
    }
    else{
      if(isDateSign){
        left=dragData.offsetX*state.scale-50;
        top=pageViewOffsetHeight- dragData.height - dragData.offsetY-state.pageTopHeight/2-dyHeight-11;       
      }else{
        left=dragData.offsetX*state.scale- dragData.width/2+11;
        top=pageViewOffsetHeight- dragData.height/2 - dragData.offsetY+state.pageTopHeight/2-dyHeight-20;
      }     
    }
    console.log(`left:${left},left差值：${dyLeft},高度差值${dyHeight},pageViewOffsetLeft：${pageViewOffsetLeft}`);       
    //删除按钮（预览模式下，不展示删除）
    let delVNode=state.isView?<span></span>: <Icon class='sealDel' type="Icon-Message-Error-2-Medium2"  onClick={()=>delSealItem(dragData.id)} style={{ fontSize: '14px', color: 'red',background:'#fff', borderRadius:'50%',border:'none' }}/>//<Button onClick={()=>delSealItem(dragData.id)} icon="Icon-Btn-Delete3" type="primary" size="small" />//<Icon class='sealDel' onClick={()=>delSealItem(dragData.id)} style={{ whiteSpace: 'nowrap' }} type="Icon-Btn-Delete1"/>

    //时间戳，仅显示角色，不显示名称
    let roleInfoStr=isDateSign?dragData.signerAs:dragData.signerAs+':'+dragData.signerName;
    //签约角色+角色主体名称
    let roleInfoVNode=<span class={'roleInfoVNode '+ dragData.skin} style={roleInfoStyle}>{roleInfoStr}</span>

    //签章或者时间戳：包含了角色信息、删除   backgroundImage: `url(`+dragData.sealImg+`)`,

    let contentVNode=
    <div id={'drag'+dragData.id} class={`sealView ${dragData.skin} ${dragData.signPointType}`} draggable={false}
      style={{left:left+'px',top:top+'px', zIndex:2}}
    ><span class='signText'>{getSignText(dragData.signPointType)}</span>{delVNode}{roleInfoVNode}</div>
             
    //创建一个容器用于存放需要动态渲染的组件
    let divElement = document.createElement('div'); 
    // //把容器插入到指定的位置
    document.querySelector(`#signContainer${_this.id}`)?.querySelector(`#pageView_${_this.id}_` + dragData.posPage)?.append(divElement); 

    //使用render函数把组件挂载到容器上,第一个参数是使用h函数创造的VNode,第二个参数是需要挂载的位置
    render(contentVNode,divElement); 

  
    //#region 支持二次拖动的逻辑(位置计算不够精确,需要打磨)
    /*
    $("#drag"+dragData.id).on("dragend",(e)=>{
      console.log(e,'dragEnd');

      const pdf = document.getElementById(`signContainer${_this.id}`)
      const pageView = document.getElementById(`pageView_${_this.id}_${dragData.posPage || dragData.datePage}`)

      let offsetX= e.pageX - pdf.offsetLeft - pageView.offsetLeft + pdf.scrollLeft;// pdf.scrollLeft 文档被放大后，横向滚动的距离,-180 框架左边的宽度
      //E签宝不支持此方式。会产生Y轴的位置偏移  
      let offsetY= pageView.offsetHeight - (event.pageY - (pdf.offsetTop + pageView.offsetTop - pdf.scrollTop));

      let currentSeal=state.posBean.filter(it=>it.id==dragData.id)[0];
      currentSeal.offsetX= offsetX;
      currentSeal.offsetY= offsetY;
      state.posBean= state.posBean.filter(it=>it.id!=dragData.id);
    
      const {left,top} =reCalculatePosition(currentSeal,pageViewOffsetHeight);

      $("#drag"+dragData.id).css("left", left+'px');
      $("#drag"+dragData.id).css("top",top+'px');

      state.posBean.push(currentSeal)
    })
    */
    //#endregion
  }

  //二次拖动后,重新计算签章的位置[二次拖动逻辑,暂未使用]
  const reCalculatePosition=(dragData,pageViewOffsetHeight)=>{
     //计算签章的位置
    let left=0;
    let top=0;

    let dyHeight=(pageViewOffsetHeight - pageViewOffsetHeight/state.scale)/2;//缩放之后，与标准scale=1的高度之差 

    //0-不限(需用户手动拖拽印章完成签署，自动签署不支持)、1-单页签、2-多页签、3-骑缝章、4 关键字签
    if(dragData.signType>0){//1-单页签、2-多页签、3-骑缝章、4 关键字签.  关键字1,单页签2,多页签3
        dragData.offsetX=dragData.offsetX||0;//x 和 y是坐标定位,offsetX ,offsetY 是x,y的相对偏移量
        dragData.offsetY=dragData.offsetY||0;

        //1-单页签、2-多页签：计算绝对位置
        if(dragData.signType==1 || dragData.signType==2){//1-单页签 ,合同模板定义的单页签
            left=dragData.x+dragData.offsetX*state.scale;//容器右边padding 18 //
            top=dragData.y+dragData.offsetY-dyHeight;// 角色高度的一半:21  
        }
        else if(dragData.signType==4){//按照关键字定位,计算相对位置(相对于关键字居中)
            left=dragData.x+ (dragData.width/2)+18+dragData.offsetX*state.scale;//容器右边padding 18 
            top= dragData.offsetY- dragData.height/2-21-dyHeight;//pageViewOffsetHeight - dragData.height/2 - dragData.y+dragData.offsetY -21;// 角色div高度的一半:21 
        }        
    }
    else{
      left=dragData.offsetX*state.scale- (dragData.width/2)-18;//+18;//容器右边padding 18       
      top=pageViewOffsetHeight- dragData.height/2 - dragData.offsetY-dyHeight-78;//-73;//+260; 23顶部padding //dragData.offsetY- dragData.height/2-73;
    }
    return {left,top};
  }

  // 把pdf页面渲染到canvas上(逐页渲染)
  const renderPdfToCanvas = function(pdf, pageNumber){		 		
      pdf && pdf.getPage(pageNumber).then(async function(page) {
          // pdf 解析的比例， 获取原始文档尺寸 scale = 1; 如果文档放大，印章x y 需要同比例缩放
          let viewport =page.getViewport({scale:state.scale});
                    
          // 遍历 pdf.numPages， 传递 不同的 Canvas ID
          let canvas = document.querySelector(`#signContainer${_this.id}`)?.querySelector('#pageCanvas_' + pageNumber);
          let context = canvas.getContext('2d');

          // 设置 canvas
          canvas.height =viewport.height;
          canvas.width = viewport.width;

          // 设置外层大小
          let pageView = document.querySelector(`#signContainer${_this.id}`)?.querySelector(`#pageView_${_this.id}_${pageNumber}`);
    
          let pageViewWidth=state.isView?viewport.width:viewport.width;//+180;//180px 是右侧操作栏的宽度
          pageView.style.height = viewport.height + 'px';		
          pageView.style.width = pageViewWidth + 'px';

          let pageViewOffsetHeight= pageView.offsetHeight;
          let pageViewOffsetLeft=pageView.offsetLeft;

          //在pdf 加载到canvas之前,计算出所有根据关键字定位匹配到的位置数据,放到state.keywordBeans中
          if(state.custUpload=='N'){ 
              initKeywordsBeans(page,pageNumber,pageViewOffsetHeight,pageViewOffsetLeft);//关键字，包含 drawKeywordSeal 的逻辑
              initSinglePageBeans();//单页签
              initMultiplePageBeans();//多页签              
          }

          // Render PDF page into canvas context
          page.render({
              canvasContext: context,
              viewport: viewport
          }).promise.then(function() { 
              // 渲染该页的印章
              drawSeal(pageNumber, pageViewOffsetHeight,pageViewOffsetLeft);//渲染自定义上传的签章
              // drawKeywordSeal(pageViewOffsetHeight,pageViewOffsetLeft);//渲染按关键字定位的印章【匹配逻辑复杂，避免匹配过程中，已经把pdf加载完成，导致遗漏签章】
              drawSingleSeal(pageViewOffsetHeight,pageViewOffsetLeft);//渲染单页签的印章
              drawMultipleSeal(pageViewOffsetHeight,pageViewOffsetLeft);//渲染多页签的印章 
             
          }).catch(function err() {
              console.log('Page error');
          });			
      });
  }

  /**
   * 初始化所有根据关键字定位匹配到的位置数据,放到state.keywordBeans中
   * @param {*} page pdf的page 对象
   * @param {*} pageNumber 当前页码
   */
  const initKeywordsBeans = async (page,pageNumber,pageViewOffsetHeight,pageViewOffsetLeft) => {
    const content =await page.getTextContent();
    const textItems = content.items;
    const text=textItems.map(txt=>txt.str).join('');
  
    console.log('pageNumber:',pageNumber);
    console.log('textItems:',textItems);
    //取关键字定位的beans
    let items=state.posBean.filter(it=>it.signType==4); //signType==4关键字定位 
    if(items.length>0){
        for (let i = 0; i < items.length; i++) {
          const bean=items[i];
          if( !(bean.dateKeyword && text.includes(bean.dateKeyword)) && !(bean.keyword && text.includes(bean.keyword))){
              continue;
          }
          // let pagesArr=getPageNums(bean.posPage);//需要落章的页码集合[改为全文检索,不支持指定页码]

          //查找当前页的Pdf内容,是否存在配置的关键字,如果存在,就生成签章位置,更新到数组中
          // if(pagesArr.includes(pageNumber)){           
              let newBean=JSON.parse(JSON.stringify(bean));                           
              newBean.posPage=null;  //位置信息置空

              let len=textItems.length;
              textItems.forEach((item,idx) => {
                //最原始的匹配：从分割的文本中 查找 关键字
                if ((bean.dateKeyword && item.str.includes(bean.dateKeyword)) || (bean.keyword && item.str.includes(bean.keyword))) {
                  // newBean.x = item.transform[4]; // x position

                  //增加字宽计算逻辑(辅助精准定位)
                  let strWidth=item.width;//字总宽度
                  let strLen=item.str.length;
                  let strWordFontSize=parseInt(strWidth/strLen);//单字的宽度
                  let keywordsIndex=bean.dateKeyword ?item.str.indexOf(bean.dateKeyword):item.str.indexOf(bean.keyword);//关键字在整个item.str中的下标位置
                  newBean.x= item.transform[4]+keywordsIndex*strWordFontSize;//精准定位到关键字的X轴起始位置

                  newBean.y= item.transform[5]; // y position
                  newBean.posPage=pageNumber;                  
                  state.keywordBeans.push(newBean);
                }   
                else{          
                  //关键字中包含 分割后的文本，联合下一个 分割文本，如果相同，就表示找到了。     
                  if((bean.dateKeyword && bean.dateKeyword.includes(item.str)) || (bean.keyword && bean.keyword.includes(item.str))) {
                    if((bean.dateKeyword && bean.dateKeyword.length-item.str.length)>0 || (bean.keyword && bean.keyword.length-item.str.length)>0){
                      if(idx+1<=len){
                        if(bean.dateKeyword==item.str+textItems[idx+1]?.str || bean.keyword==item.str+textItems[idx+1]?.str){
                          newBean.x = item.transform[4]; // x position
                          newBean.y= item.transform[5]; // y position
                          newBean.posPage=pageNumber;                  
                          state.keywordBeans.push(newBean);
                        }
                      }
                    }
                    else{
                      newBean.x = item.transform[4]; // x position
                      newBean.y= item.transform[5]; // y position
                      newBean.posPage=pageNumber;                  
                      state.keywordBeans.push(newBean);
                    }
                  }        
                }       
              });  
          // }               
        }
    }
    console.log('关键字beans:--',state.keywordBeans);
    drawKeywordSeal(pageViewOffsetHeight,pageViewOffsetLeft);
  }

  let hasInitSingleBeans=false;
  //单页签署
  const initSinglePageBeans = () => {
    if(hasInitSingleBeans) return;

     //取单页签的beans
     let items=state.posBean.filter(it=>it.signType==1); //signType==1 单页签

     if(items.length>0){
        for (let i = 0; i < items.length; i++) {
          const bean=items[i];                                                                  
          bean.x = 0;//绝对定位的位置
          bean.y= 0;         
          state.singleBeans.push(bean);
      }
      hasInitSingleBeans=true;
    }
  }

  
  let hasInitMultipleBeans=false;
  //多页签署
  const initMultiplePageBeans = () => {
    if(hasInitMultipleBeans) return;

     //取多页签的beans
     let items=state.posBean.filter(it=>it.signType==2); //signType==2 多页签

     if(items.length>0){
        for (let i = 0; i < items.length; i++) {          
          const bean=items[i];
          let pagesArr=getPageNums(bean.posPage);//需要落章的页码集合

          pagesArr.forEach(pageNumber=>{
            let newBean=JSON.parse(JSON.stringify(bean)); 
            newBean.x =0 ;//绝对定位
            newBean.y= 0;
            newBean.posPage=pageNumber;                  
            state.multipleBeans.push(newBean);
          })
      }
      hasInitMultipleBeans=true;
    }
  }

  
  /**
   * 
   * @param {*} event 
   * @param {*} sealData :{beanType:'company',offsetX:null,offsetY:null,signerAs,signerName,sealImg:xxx}]
   */
  const _ondragstart=(event, sealData)=>{
    
    const pos = {
        'offsetX': 0, // 签署位置横坐标
        'offsetY': 0, // 签署位置纵坐标
    };

    const dragData = Object.assign(pos, sealData);

    console.log('dragData:'+JSON.stringify(dragData));

    event.dataTransfer.setData('Text', JSON.stringify(dragData));
    //  IE下没有 setDragImage 这个属性
    if(event.dataTransfer.setDragImage) {
      // 设置鼠标位置
      event.dataTransfer.setDragImage(event.target, 50, 50);
    }
  }

  let _ondragover =(event)=>{
      event.preventDefault();
      event.stopPropagation();    
  }

  /**
   * 
   * @param {*} event 
   * @param {*} pageNumber :第几页
   */
  const _ondrop=function(event, pageNumber){
    //pageNumber为空的时候，不进入签章操作【避免误操作生成垃圾数据】
    if(!pageNumber) return ;

    event.preventDefault();
    event.stopPropagation();

    const pdf = document.getElementById(`signContainer${_this.id}`)
    const pageView = document.getElementById(`pageView_${_this.id}_${pageNumber}`)
    
    const dragData = JSON.parse(event.dataTransfer.getData('Text'));

    let offsetX= event.pageX - pdf.offsetLeft - pageView.offsetLeft + pdf.scrollLeft;// pdf.scrollLeft 文档被放大后，横向滚动的距离,-180 框架左边的宽度
    //E签宝不支持此方式。会产生Y轴的位置偏移
    // let offsetY =  event.pageY - (pdf.offsetTop + pageView.offsetTop - pdf.scrollTop)-41;    
    let offsetY= pageView.offsetHeight - (event.pageY - (pdf.offsetTop + pageView.offsetTop - pdf.scrollTop));

    //签章数据
    dragData.offsetX =offsetX;
    dragData.offsetY = offsetY;

    // 存储提交印章
    dragData.posPage = pageNumber
    dragData.width = dragData.width || sWidth
    dragData.height = dragData.height || sHeight;
    dragData.id = 'seal_' + Date.parse(new Date())
    dragData.skin=getSignColor(dragData.roleIndex);

    let isDateSign=dragData.signPointType=='date';//是否是时间戳
    let beanData=JSON.parse(JSON.stringify(dragData));    
    //入库处理：因为入库数据要传给E签宝签约页面。此处增加特殊处理，用来减少偏差，在后续回写的时候，需要把减掉的数据加回来，把加的数据减掉。
    if(isDateSign){
       beanData.offsetX= beanData.offsetX-58;
       beanData.offsetY= beanData.offsetY+25;
    }else{
      beanData.offsetX= beanData.offsetX+12;
      beanData.offsetY= beanData.offsetY-12;
    }
    beanData.isAdding=true;//标记为本次添加的印章（用于签章位置入库计算）
    state.posBean.push(beanData);
    console.log(state.posBean, 'posBean');

    drawSealToPage(dragData, pageView.offsetHeight);//拖签章到页面
  }
  //保存位置
  const submitSign=()=>{   
    let resultList=fmtSignData(state.posBean);

    //没有签章信息，不允许保存提交位置
    if(resultList.filter(it=>it.page>0).length==0){
      _this.$Message.error('必须添加签章信息！');
      return;
    }
    console.log('contractDocumentId:',props.contractDocumentId);
    console.log('resultList:',resultList);

    _this.$rest.post(`/esign/diy/saveContractDocStamp/${props.contractDocumentId}`, resultList)
    .then(res => {
      if (res) {       
          _this.$Message.success(langData.base.appframe.common.saveSuccess);      
          // _this.$flexTabs.close(state.__id);
          setTimeout(() => {
            window.close();
          }, 500);
      } else {
          _this.$Message.error(langData.base.appframe.common.saveFailed)
      }
    })
    .catch(error => {
        // 处理异常
        console.log('saveContractDocStamp error:',error);
    })
  }

  //把页面的签章数据，包装成接口需要的入参格式
  const fmtSignData=(posBean)=>{
    let idList=[];//存放所有的contractDocSignatoryId

  // 按照签署主体ID分组，使用 reduce 方法进行动态分组
    const groupedObjects = posBean.reduce((result, obj) => {
      // 获取当前对象的 contractDocSignatoryId 值
      const { contractDocSignatoryId } = obj;
      
      // 如果 result 中不存在 contractDocSignatoryId 对应的数组，则初始化一个空数组
      if (!result[contractDocSignatoryId]) {
        result[contractDocSignatoryId] = [];
        idList.push(contractDocSignatoryId);
      }
      
      // 将当前对象放入对应的 contractDocSignatoryId 数组中
      result[contractDocSignatoryId].push(obj);
      
      return result;
    }, {});
 
    // groupedObjects 现在是一个对象，键为不同的 contractDocSignatoryId，值为对应 contractDocSignatoryId 的对象数组
    console.log(groupedObjects);
    let resultList=[];//存放组装好的签章数据

    idList.forEach((id)=>{
      if(groupedObjects[id] && groupedObjects[id].length>0){
        let sealBeanArr= groupedObjects[id].filter(it=>it.signPointType!='date' && it.posPage);//印章中，过滤page为空的垃圾数据
        let dateBeanArr= groupedObjects[id].filter(it=>it.signPointType=='date');
        sealBeanArr.forEach(seal=>{
          let obj={};
            obj["contractDocSignatoryId"]=id; 
            obj["page"]=seal.posPage;
            obj["offsetX"]=formatNum(seal.offsetX);
            obj["offsetY"]=formatNum(seal.offsetY);

            //自定义上传的文档，且签章不是本次编辑的时候，把差值补回来
            if(seal.signType==0 && !seal.isAdding){
                obj["offsetX"]=formatNum(seal.offsetX+12);
                obj["offsetY"]=formatNum(seal.offsetY-12);
            }

            obj["stampType"]=seal.stampType;
            obj["signType"]=seal.signType;
            let dateObj=null;
            if(dateBeanArr && dateBeanArr.length>0){
              //根据印章的页码获取该页对应的时间戳（可能不存在）
              dateObj=getDateSeal(seal.posPage,dateBeanArr);

              //时间戳存在的时候，设置时间戳位置信息
              if(dateObj){
                obj["isAddDate"]='Y';
                obj["dateFormat"]="YYYY-MM-DD";
                obj["datePage"]=dateObj.posPage;
                obj["dateOffsetX"]=formatNum(dateObj.offsetX);
                obj["dateOffsetY"]=formatNum(dateObj.offsetY);

                //自定义上传的文档，且签章不是本次编辑的时候，把差值补回来
                if(seal.signType==0 && !dateObj.isAdding){
                  obj["dateOffsetX"]=formatNum(dateObj.offsetX-58);
                  obj["dateOffsetY"]=formatNum(dateObj.offsetY+25);
                } 

                //移除掉已经放入resultList中的时间戳信息
                dateBeanArr=dateBeanArr.filter(t=>t.id!=dateObj.id);
              }
            }		
            resultList.push(obj);
        })
        //剩余的时间戳处理
        if(dateBeanArr && dateBeanArr.length>0){			
          dateBeanArr.forEach(function(item,idx){
            let obj=fmtSealItem(id,item);
            resultList.push(obj);				
          })			
        }
      }
    })
    return resultList;
  }

  const fmtSealItem=function(id,dateSeal){
		let obj={};
		obj["contractDocSignatoryId"]=id;    
		if(dateSeal){
			obj["isAddDate"]='Y';
			obj["dateFormat"]="YYYY-MM-DD";
			obj["datePage"]=dateSeal.posPage;
			obj["dateOffsetX"]=formatNum(dateSeal.offsetX);
			obj["dateOffsetY"]=formatNum(dateSeal.offsetY);
      obj["stampType"]=dateSeal.stampType;
		}
		return obj;
	}

  //根据印章的页码获取该页对应的时间戳（可能不存在）
  const getDateSeal=(page,dateArr)=>{
		if(!dateArr || dateArr.length==0){
			return null;
		}
		let dateObjArr=dateArr.filter(t=>t.posPage==page);
		if(!dateObjArr || dateObjArr.length==0){
			return null;
		}
		return dateObjArr[0];
	}

  const formatNum=(value,decimalCount)=>{
    decimalCount=decimalCount?decimalCount:0;
    if(value && parseFloat(value)){
      return parseFloat(value).toFixed(decimalCount);
    }
    return 0;
  }

  // 删除印章
  const delSealItem = function(id){    
      for(let index = 0; index < state.posBean.length; index++) {
          if(state.posBean[index].id == id) {
            state.posBean.splice(index, 1)
              break
          }
      }
      $("#drag" + id).remove()
  }

  const getSignText = (signPointType) => {
    signPointType=signPointType.toUpperCase()
    let name='';
    switch (signPointType) {
        case 'ORGANIZE':
          name='签章位置';
          break;
        case 'PERSON':
          name='签约人签名位置';
          break;
        case 'LEGAL':         
          name='法代签名位置';
          break;            
        default:
          name='日期位置';
          break;
    }
    return name;
}

//获取签章的颜色（逻辑：按照角色，区分不同的颜色）
const getSignColor = (index) => {
  let colors=['blue','orange','purple','green','red','yellow','pink','brown','cyan','olive'];
  if(index>colors.length-1){
    return 'default';
  }
  return colors[index];
}

//缩小
const zoomIn = () => {  
  if(state.scale<=1){
    _this.$Message.error('已缩小至100%，不能再缩小了！');
    return;
  }
  state.scale-=0.2;
  state.zoomOutCount--

  $(`#signContainer${_this.id}`).html('');
  hasDrawKeywordSign=false;
  hasDrawSingleSeal=false;
  hasDrawMultipleSeal=false;
  rendererPdf();
}

//放大
const zoomOut = () => {
  if(state.scale>=2){
    _this.$Message.error(`已放大至200%，不能再放大了！`);
    return;
  }
  state.scale+=0.2;
  state.zoomOutCount++  

  
  $(`#signContainer${_this.id}`).html('');
  hasDrawKeywordSign=false;
  hasDrawSingleSeal=false;
  hasDrawMultipleSeal=false;
  rendererPdf();
}

onMounted(() => {   
  $(`#signContainer${_this.id}`).html('');
  let height1=$("#ro-main-content").height(); 
  let hegiht2=$(".ro-nav-container").height();
  state.pageTopHeight=35;//height1+hegiht2+27;//27为每个pageView的marginTop  //35
  rendererPdf();
})
defineExpose({
  state
})
</script>

<style lang="less">    
  @import url('./style/index.less');
</style>

 
