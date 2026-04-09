<!--
 * @Author: xhan4
 * @Date: 22022-04-06 17:47:09
 * @LastEditTime: 2022-04-11 14:50:03
 * @LastEditors: xhan4
 * @Description:显示PDF
-->
<template>
  <component :is="_renderPDFViewerCase"/>
</template>
<script lang="jsx" setup>
import {Iframe} from "@amix/components"
import {useRoute} from 'vue-router'


let _this  = getCurrentInstance().proxy
const route = useRoute()
const props = defineProps({
  param: Object
})

const getRelativeUrl = (url, fileName) => {
  let realUrl = url
  if (url?.startsWith('.')) {
    // 说明文件地址是相对于当前的地址
    const tempUrl = url.replace(/^./g, '')
    realUrl = window.location.origin + tempUrl
  }
  if (!realUrl?.includes('X-SESSION-TOKEN')) {
    // 判断是否需要拼接token
    if (realUrl?.includes('?')) {
      realUrl = `${realUrl}&${encodeURIComponent(`X-SESSION-TOKEN=${_this.$cache.getSessionId()}`)}%26fileName%3D${fileName ? fileName.split('.')[0] : 'document'}.pdf`
    } else {
      realUrl = `${realUrl}?${encodeURIComponent(`X-SESSION-TOKEN=${_this.$cache.getSessionId()}`)}%26fileName%3D${fileName ? fileName.split('.')[0] : 'document'}.pdf`
    }
  }
  realUrl=realUrl.replace('[','').replace(']','').replace('{','').replace('}','');
  return realUrl
}
const _renderPDFViewerCase = () => {
let paramStr = ''
  try{
    paramStr = JSON.parse(decodeURIComponent(atob(route.fullPath.split('?')[1])))
  }catch(e){
    
  }
  const fullURL = `${'/pdfjs-2.2.228/web/viewer.html'}?file=${getRelativeUrl(props.param.fileUrl||paramStr.url, props.param.fileName)}`
  return (<Iframe url={fullURL} offsetTop={props.param.offsetTop}></Iframe>)
}
</script>
<style lang="less">

</style>
