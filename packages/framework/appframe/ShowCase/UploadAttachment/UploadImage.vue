<!--
 * @Author: xhan4
 * @Date: 2022-04-07 16:40:10
 * @LastEditTime: 2022-04-25 17:15:09
 * @LastEditors: xhan4
 * @Description: UploadImage
-->
<template>
  <component :is="_renderUploadImage"/>
</template>
<script lang="jsx" setup>
import {Modal, Upload} from 'ant-design-vue'
import {Icon} from "@amix/components"
import config from '@/lib/config'
import {cache} from '@amix/tools'

function getBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = error => reject(error)
  })
}

const props = defineProps({
  fileList: Array
})
const state = reactive({
  previewVisible: false,
  previewImage: '',//Icon-Btn-Upload-4
  fileList: props.fileList
})

const handleCancel = () => state.previewVisible = false

const handlePreview = async file => {
  if (!file.url && !file.preview) {
    file.preview = await getBase64(file.originFileObj)
  }
  state.previewImage = file.url || file.preview
  state.previewVisible = true
}
const handleChange = ({fileList}) => {
  state.fileList = fileList
}

const _renderUploadImage = () => {
  const header = {
    'X-SESSION-TOKEN': cache.getSessionId()
  }
  // common/FileOperateController/uploadAndCreateFile/7159/CUSTOMER/CUSTOMER
  const uploadButton = (
      <div>
        <Icon type="Icon-Card-Fold"/>
        <div class="ant-upload-text">上传图片</div>
      </div>
  )
  console.log('fileList', state.fileList)
  return (
      <div class="upload-image">
        <Upload
            action={`${config.baseUrl}/common/FileOperateController/uploadFile/simple`}
            listType="picture-card"
            fileList={state.fileList}
            onPreview={handlePreview}
            onChange={handleChange}
            headers={header}
            accept="image/*"
        >
          {state.fileList.length >= 8 ? null : uploadButton}
        </Upload>
        <Modal open={state.previewVisible} footer={null} onCancel={handleCancel}>
          <img alt="example" style={{width: '100%'}} src={state.previewImage}/>
        </Modal>
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
