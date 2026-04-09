<!--
 * @Author: xhan4
 * @Date: 2022-04-07 10:24:07
 * @LastEditTime: 2022-04-25 17:15:54
 * @LastEditors: xhan4
 * @Description: filelistItem
-->
<template>
  <component :is="_renderFileListItem"/>
</template>
<script lang="jsx" setup>
import {message, Progress, Tooltip} from 'ant-design-vue'
import {Icon} from "@amix/components"
import config from '@/lib/config'
import axios from 'axios'

const {proxy} = getCurrentInstance()
const _this = proxy
const props = defineProps({
  fileInfo: Object,
  fileList: Array
})
const state = reactive({
  uploading: false, // 上传中状态
  error: false,
  percent: 0,
  fileSize: props.fileInfo.size
})
onMounted(() => {
  handleUpload()
})

// 文件上传改变的时候
_this.configs = {
  headers: {'Content-Type': 'multipart/form-data'},
  withCredentials: true,
  onUploadProgress: (progress) => {
    const {loaded} = progress
    const percent = (loaded / state.fileSize * 100).toFixed(0)
    state.percent = percent
  }
}
// 点击上传
const handleUpload = () => {
  const formData = new FormData()
  formData.append('file', props.fileInfo)
  state.uploading = true
  // 请求本地服务
  axios.post(config.baseUrl + '/common/FileOperateController/uploadFile/simple', formData, _this.configs).then(res => {
    state.percent = 100
    state.uploading = false
    state.error = false
  }).catch((e) => {
        // 上传失败
        console.log(e)
        state.error = true
        state.percent = 0
        message.error(e.toString())
      }
  )
}
const cancelUpload = () => {
  document.getElementById(props.fileInfo.uid).style.display = 'none'
  for (let i = 0; i < props.fileList.length; i++) {
    if (props.fileList[i].uid === props.fileInfo.uid) {
      props.fileList.splice(i, 1)
    }
  }
}

const _renderFileListItem = () => {
  return (
      <div class='file-item' id={fileInfo.uid}>
        <div class='file-item-column'
             style={{width: '40%', textOverflow: 'ellipsis', overflow: 'hidden', marginLeft: 10}}>
          <Tooltip><span style={{color: state.error ? 'red' : '#000000'}}>{fileInfo.name}</span></Tooltip>
        </div>
        <div class='file-item-column' style={{width: '30%'}}>
          <Progress percent={percent} status="active" size="small"/>
        </div>
        {state.error
            ? <div class='file-item-column' style={{width: '5%'}}>
              <Icon type="caret-right" onClick={handleUpload}/>
            </div>
            : ''}
        <div class='file-item-column' style={{width: '5%', marginLeft: '10px'}}>
           <Icon type="Icon-Form-Add-Delete-Nomal" onClick={() => {
            state.status = true
            cancelUpload()
          }}/>
        </div>
      </div>
  )
}
</script>
<style lang="less">

</style>
