<!--
 * @Author: xhan4
 * @Date: 2022-04-07 16:48:45
 * @LastEditTime: 2023-12-07 18:34:37
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: UploadTable
-->
<template>
    <component :is="_renderUploadTable" />
</template>
<script setup lang="jsx">
import { Message, Upload } from "@amix/components"

import { cache } from "@amix/tools"
const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
_this.attacType = 'AttachmentTypeTest'
_this.upload = []
_this.userId = cache.getUser().id
_this.dataSource = new Map()

const props = defineProps({
})

onMounted(() => {
  _getData('didmount')
})
const _getData = (type, name, index) => {
  _this.$rest.get('/showcase/attacUploadController/getAttacList/AttachmentTypeTest').then(res => {
    const data = new Map()
    let list = []
    let emptyItemIndex = -1
    res.map(item => {
      list = item.filelist
      if (list.length === 0) {
        data.set(item.name[0].name, [])
      } else {
        for (let i = 0; i < list.length; i++) {
          if (list[i].fileId === null || list[i].fileName === null) {
            emptyItemIndex = i
          } else {
            list[i] = {
              ...list[i],
              uid: i,
              name: list[i].fileName,
              status: 'done',
              url: 'javascript:void(0)'
            }
          }
        }
        emptyItemIndex !== -1 && list.splice(emptyItemIndex, 1)
        data.set(item.name[0].name, list)
      }
    })
    type === 'didmount' ? _this.dataSource = data : updateFileList(data, type, name, index)
  }).catch(err => console.log(err))
}

const updateFileList = (data, type, name, index) => {
  const fileList = data.get(name)
  if (type === 'remove' && fileList.length === 0) {
    const element = document.querySelector(`.filetable-placeholder-${index}`)
    element.style.display = 'inline'
  }
  if (type === 'upload') {
    if (fileList.length === 1) {
      const element = document.querySelector(`.filetable-placeholder-${index}`)
      element.style.display = 'none'
    }
    _this.upload[index].state.fileList = fileList
  }
}

const formReady = (volist) => {
  _this.volist = volist
  _this.volist.setColumnTemplate('files', (text, record, index) => {
    return (
      _this.dataSource.get(record.name) && <div class={`${_prefix}-filetable-input`} onClick={(e) => getUploadBtn(e)}>
                    <span class={`filetable-placeholder-${index}`} style={{ display: _this.dataSource.get(record.name).length !== 0 && 'none' }}>点击上传附件</span>
                    <Upload
                        action={`/showcase/attacUploadController/uploadFile/${_this.userId}/${record.name}/${record.nameI18nCode}`}
                        onChange={(status, file) => onChange(status, file, record.name, index)}
                        showUploadList={true}
                        fileList={_this.dataSource && _this.dataSource.get(record.name)}
                        onRemove={(file) => onRemove(file, index, record.name)}
                        onPreview={onPreview}
                        didMount={uploadMount}
                    />
                </div>
    )
  })
}

const uploadMount = (value) => {
  _this.upload.push(value.getInstance())
}

const onPreview = (file) => {
  const { fileId } = file
  _this.$rest.download(`/showcase/attacUploadController/downloadFile/${fileId}`, 'get')
}

const onChange = (status, file, name, index) => {
  if (status === 'done') {
    const node = document.querySelector('span.ant-upload-list-item-name').closest('.ant-upload-list-item');
    node.style.opacity = '0';
    _getData('upload', name, index)
    _this.$Message.success(langData.base.appframe.common.uploadSuccessful)
  }
}

const onRemove = (file, index, name) => {
  _this.$rest.get(`/showcase/attacUploadController/deltetFile/${file.fileId}`)
  _this.$Message.success(langData.base.appframe.common.deleteSuccess)
  _getData('remove', name, index)
}

const getUploadBtn = (e) => {
  const uploadBtn = e.target.querySelector('button');
  if (uploadBtn.length !== 0) {
    uploadBtn[0].click()
  }
}

const _renderUploadTable = () => {
  _this.objectId = 7160
  _this.objectType = 'CUSTOMER'
  _this.groupCode = 'CUSTOMER'
  return (
            <DataTable
                dataFormId={'common-AttacUploadTest'}
                formReady={formReady}
                showPagination={false}
                pageSize={999}
            />
  )
}
</script>
<style lang="">

</style>
