<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>

import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy
const props = defineProps({
  taskId: String,
  commentId: String
})

const state = reactive({
  fileId: null,
  voInfo: null
})

onUnmounted(()=> {
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (info) => {
  state.voInfo = info
}

const dataReady = (info) => {
  state.voInfo = info
  const {fileId} = state.voInfo.getData()
  state.fileId = fileId
}

const beforeDownloadFile = (fileId) => {
  if (!fileId) {
    _this.$Message.info(langData.base.appframe.common.pleaseUploadFiles)
    return false
  }
}

const render = () => {
  return state.fileId ? (
      <div style='display: flex;'>
        <div style='margin-top: 12px; margin-left: 6px;'>
          <Download
              action={`/common/FileOperateController/downloadFileByFileId/${state.fileId}`}
              disabled={!state.fileId}
              beforeDownload={() => beforeDownloadFile(state.fileId)}
              name='下载附件'
          />
        </div>
        <DetailInfo
            dataFormId='workflow-CommentFileInfo'
            params={{taskId: props.taskId, commentId: props.commentId}}
            formReady={formReady}
            dataReady={dataReady}
        />
      </div>
  ) : null
}
</script>
