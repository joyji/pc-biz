<!--
 * @Author: xhan4
 * @Date: 2022-04-07 15:39:36
 * @LastEditTime: 2022-05-18 10:58:09
 * @LastEditors: xhan4
 * @Description: uploadattachment
-->
<template>
  <component :is="_renderUploadAttachment"/>
</template>
<script lang="jsx" setup>
import {Upload} from "@amix/components"
import {Divider} from 'ant-design-vue'
import UploadImage from './UploadImage'
import UploadTable from './UploadTable'
import UploadFolder from './UploadFolder'
import UploadDocument from './UploadDocument'


let _this  = getCurrentInstance().proxy

const props = defineProps({})
const attrs = useAttrs()
const state = reactive({
  loading: false
})

const handleChange = (fileStatus, file) => {
  if (fileStatus === 'done') {
    _this.$Message.info('上传成功')
  } else if (fileStatus === 'uploading') {
    state.loading = true
  } else if (fileStatus === 'removed') {
    _this.$Message.info('删除成功!')
    state.loading = false
  } else if (fileStatus === 'error') {
    _this.$Message.error('上传失败')
  }
}

const handleRemove = (file) => {
  console.log('remove', file)
}

const _renderUploadAttachment = () => {
  return (
      <div class="uploadAttachment">
        <span style={{fontSize: '26px'}}>附件上传</span>
        <UploadTable/>
        <Divider/>
        <div class="uploadFiles">
          <Upload
              name={'上传'}
              action={'/common/FileOperateController/uploadFile/simple'}
              showUploadList={true}
              onChange={handleChange}
              onRemove={handleRemove}
              status={state.loading}
          />
        </div>
        <Divider/>
        <UploadImage fileList={[
          {
            uid: '-1',
            name: 'image.png',
            status: 'done',
            url: 'https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png'
          }
        ]}/>
        <Divider/>
        <UploadFolder/>
        <Divider/>

        <Divider/>
        <UploadDocument {...props} {...attrs} />
      </div>
  )
}
</script>
<style lang="">

</style>
