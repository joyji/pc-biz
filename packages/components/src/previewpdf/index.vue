<template>
   <component :is="renderPDF"></component>
</template>

<script setup lang="jsx">

import {render} from 'vue'; 

import {utils,cache} from'@amix/tools'; 

const COMPONENT_NAME = 'RoPreviewPdf' 
defineOptions({
  name: COMPONENT_NAME,
})

const props=defineProps({
   //pdf地址:可访问的网络地址
  pdfUrl: {
    type:String,    
    required:true
  },
  scale:{
    type:Number,
    default:1,
  }
})

const  _this  = getCurrentInstance().proxy;
// 提交印章数组 
const fileUrl=props.pdfUrl;//获取文档二进制数据流的请求地址 
 
const cMapUrl=location.origin+'/js/pdfjs3.9/web/cmaps/';
const isCompressed=false;
_this.id=Math.uuid();
const renderPDF=ref(null);
_this.__id=utils.parseUrl();

const state=reactive({
  ...props, 
  zoomOutCount:0,
});

onMounted(() => {
   
  renderPDF.value=<div class='ui-h100'>
            <div class='sign_warp_preview'>
              <div class='sign_zoom'>
                <div class='box'> 
                  <span class='btnZoom zoomin' onClick={zoomIn}>缩小</span>
                  <span class='btnZoom zoomout' onClick={zoomOut}>放大</span>
                </div>           
               </div>  
              <div class='sign_content full' id={`signContainer${_this.id}`}></div>
            </div>
    </div>     
})

onMounted( async () => {
 //清空页面
 $(`#signContainer${_this.id}`).html('');
  rendererPdf();
})

  const zoomIn=()=>{
    if(state.scale<=1){
    _this.$Message.error('已缩小至100%，不能再缩小了！');
    return;
    }
    state.scale-=0.2;
    state.zoomOutCount--

    $(`#signContainer${_this.id}`).html(''); 
    rendererPdf();
  }

  //放大
  const zoomOut = () => {
    if(state.scale>=3){
      _this.$Message.error(`已放大至300%，不能再放大了！`);
      return;
    }
    state.scale+=0.2;
    state.zoomOutCount++  
    
    $(`#signContainer${_this.id}`).html('');
    rendererPdf();
  }
  // 解析pdf
  const rendererPdf =()=>{               
    if(!pdfjsLib) return;

    let loadingTask = pdfjsLib.getDocument(
      {
        url:fileUrl,
        httpHeaders:{
          'X-SESSION-TOKEN': cache.getSessionId(),
          "withCredentials": true
        }
      }
    );
    // 解析pdf
    loadingTask.promise.then((pdf)=> {
      console.log('PDF loaded');
      //设置pdf文本字体，避免特殊字体报错或者警告而无法展示
      pdf._transport.cMapReaderFactory.baseUrl=cMapUrl;
      pdf._transport.cMapReaderFactory.isCompressed=isCompressed;
          // pdf.numPages 当前文档总页数
          // 遍历 pdf.numPages， 调用 renderer(pdf, n) 获取多文档展示        
          for(let index = 1; index <= pdf.numPages; index++) {
              rendererTemplate(index)
              nextTick(()=>{
                renderer(pdf, index);
              })
          }
    }, (reason) =>{
        // PDF loading error
        console.error(reason);
        alert('PDF文件加载失败，请检查文件是否存在。');
    });
  }

    // 新增dom
    const rendererTemplate=(pageNumber)=>{
      //创建一个容器用于存放需要动态渲染的组件
      let son = document.createElement('div');

      //把容器插入到指定的位置
      document.querySelector(`#signContainer${_this.id}`).append(son); 
      
      //构造需要动态展示的组件 div
      let vNode= h('div',
                  {id:'pageView_'+pageNumber,class:'pageView', 
                    style:{ width:'100vw !important' }
                  },
                  h('canvas',{id:'pageCanvas_' + pageNumber,class:'pageCanvas'})
                )

      //使用render函数把组件挂载到容器上,第一个参数是我们使用h函数创造的VNode,//第二个参数是需要挂载的位置
      render(vNode,son);
    }
 

    // 渲染 pages
    const renderer = function(pdf, pageNumber){		 		
        pdf && pdf.getPage(pageNumber).then(function(page) {
            // pdf 解析的比例， 获取原始文档尺寸 scale = 1; 如果文档放大，印章x y 需要同比例缩放
            let viewport =page.getViewport({scale:state.scale});
            
          
            // 遍历 pdf.numPages， 传递 不同的 Canvas ID
            let canvas = document.querySelector(`#signContainer${_this.id}`)?.querySelector('#pageCanvas_' + pageNumber);
            let context = canvas.getContext('2d');

            // 设置 canvas
            canvas.height =viewport.height;
            canvas.width = viewport.width;

            // 设置外层大小
            let pageView = document.querySelector(`#signContainer${_this.id}`)?.querySelector('#pageView_' + pageNumber);
			
			      let pageViewWidth=viewport.width;//+180;//180px 是右侧操作栏的宽度
            pageView.style.height = viewport.height + 'px';		
            pageView.style.width = pageViewWidth + 'px';

            // Render PDF page into canvas context
            page.render({
                canvasContext: context,
                viewport: viewport
            }).promise.then(function() {
                // 渲染印章
                // rendererSeal(pageNumber, pageView.offsetHeight)             
            }).catch(function err() {
                console.log('Page error');
            });			
        });
    }

   
</script>

<style lang="less">    
  @import url('./style/index.less');
</style>

 
