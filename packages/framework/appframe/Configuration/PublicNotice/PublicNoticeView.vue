
<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { Divider, Spin } from 'ant-design-vue';
import { onMounted } from 'vue';

const _this = getCurrentInstance().proxy;
const props = defineProps({
record:Object,
close:Function
});
console.log(props);
const state = reactive({
  record:{},
  loading:true,
  fileList:[]
});

onMounted(()=>{
  _this.$rest.get(`/dataform/data/one/configuration-PublicNoticeInfo/id=${props.record.publicNoticeId}`).then(res=>{
    state.record = res.body
    state.fileList = res.body.fileList||[]
    state.loading = false
  })
})
const preview = ({fileId,name})=>{
    
    const fileType = name.substring(name.lastIndexOf(".") + 1).toLowerCase();
    if (!fileType) return;

    if (['pdf', 'txt', 'json', 'doc', 'docx', 'ppt', 'pptx'].includes(fileType)) {
        const showFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${fileId}`,false,'config');
        _this.$flexTabs.open(`在线查看-${name}`, `ShowCase/Office/PDFViewerCase`, {url: showFileUrl});
        props.close&&props.close()
    } else if (['png', 'jpg', 'gif', 'bmp', 'jpeg'].includes(fileType)) {
        // 图片类型用ImageViewer查看
        const showFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${fileId}`, false,'config');
        _this.$openModal(h('div',{
            style:{padding:'10px'}
        },[
            h(Image,{
                src:showFileUrl,
            })
        ]),{
            title:'在线查看-'+name,
        });
    }else{
        _this.$Message.error('此文件类型不支持预览，请下载查看!')
    }
}
const downloadItem = (row)=>{
  state.loading = true
  _this.$rest.download(`/file/opr/downloadFileByFileId/${row.fileId}`, 'get' ,{},{},{},'config').then(r=>{
    state.loading = false
  }).catch(e=>{
    state.loading = false
  });
}
const render=()=>{
  return <Spin spinning={state.loading}>
            <div class={'notice-view'}>
              <div class={'notice-view-title'}>{state.record.noticeTitle}</div>
              <div class={'notice-view-time'}>{state.record.publishTime && '发布时间：' + state.record.publishTime}</div>
              {state.record.content && <Divider/>}
              <div class={'notice-view-content'} style="white-space: pre-wrap;">{state.record.content}</div>
              {state.fileList.length > 0 && <Divider/>}
              <div class={'notice-view-fileList'}>
                <div class={'notice-view-fileList-title'}>{state.fileList.length > 0 && '附件'}</div>
                {state.fileList.map(file => {
                  return (
                      <div class={'notice-view-file-container'}>
                      <span class={'notice-view-file'} title={file.name}
                            onClick={() => preview(file)}>{'· ' + file.name}
                      </span>{state.record.filePermit === 'Download' &&
                          <Icon type='gy-download' style={{marginLeft: '10px'}} onClick={() => downloadItem(file)}/>}</div>
                  )
                })}</div>
            </div>
        </Spin>
}
</script>
<style lang='less'>
@import url('./index.less');
</style>
