<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
图片预览
</docs>
<template>
    <component :is="renderIframe"/>
</template>
<script setup lang="jsx">
import { DataTable,Iframe,ImageViewer } from '../../components';

   const images=[
    {
      url: 'https://image0.lietou-static.com/img/5bfe9bf674719df0ac9a1f3903a.png',
      thumbnailUrl: 'https://image0.lietou-static.com/img/5bfe9bf674719df0ac9a1f3903a.png',
      containSession: false,
      info: '安硕数科',
      title: '安硕数科'
    },
{
    url:'https://down.51rc.com/imagefolder/Logo/L10480000/10477601_b20170711094936.gif',
      thumbnailUrl: 'https://down.51rc.com/imagefolder/Logo/L10480000/10477601_b20170711094936.gif',
      containSession: false,
      info: '安硕数科',
      title:'安硕数科'
}]

    
    const  renderIframe=()=>{
    return(
        <div style={{width:'500px',height:'600px',overflow:'scroll'}}>
            <ImageViewer images={images}></ImageViewer>
        </div>
    )
}
</script>