<template>
  <component :is='_renderProductDocumentList'></component>
</template>

<script lang="jsx" setup>

import {Button} from "@amix/components";

let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])

_this.projManageId = props.param.projManageId || props.projManageId
const state = reactive({
  readOnly: props.reading
})

const formReady = (voList) => {
  _this.voList = voList
  if(props.reading){
    _this.voList.setColumnTemplate('fileList', (text, record, i) => {
      if(text){
        return text.map(item=>{
          return <><a onClick={() => fileNameOpen(item)}>{item.name}</a><Icon type='gy-download'
                                                                              style={{marginLeft: '10px'}}
                                                                              onClick={() => downloadItem(item)}/></>
        })
      }else{
        return <div></div>
      }
    })
  }else{
    _this.voList.setColumnTemplate('fileList', (text, record, i) => {
      if(text){
        return text.map(item=>{
          return (<div>
            <a onClick={() => fileNameOpen(item)}>{item.name}</a>
            <Icon onClick={() => deleteItem(item,record)}
                  style={{marginLeft: '10px'}}
                  type={'gy-delete'}></Icon><Icon type='gy-download'
                                                  style={{marginLeft: '10px'}}
                                                  onClick={() => downloadItem(item)}/>
          </div>)
        })
      } else {
        return <div></div>
      }
    })
  }
}

const fileNameOpen = (record) => {
  _this.$previewDocument({fileId: record.fileId, fileName: record.name})
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  if (!state.readOnly) {
    _this.voList.setColumnTemplate('operation', (text, record, i) => {
      return <div>
        <Upload name={'上传'}
                contextPath={'config'}
                action={"/file/opr/uploadFile/simple"}
                fileListNumber={5}
                showUploadList={true}
                onChange={(a, b, c) => uploadOnChange(a, b, c, record)}
                disabled={false}
                customDocumentSuffix={['.pdf', '.png', '.jpg', '.gif', '.doc', '.docx', '.zip']}
                style={{marginRight: '5px', marginLeft: '5px'}}/>
      </div>;
    });
  }
}

const downloadItem = (row)=>{
  _this.$rest.download(`/file/opr/downloadFileByFileId/${row.fileId}`, 'get' ,{},{},{},'config');
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const uploadOnChange = (handleType, file, obj, record) => {
  if (handleType === 'done') {
    const item = file?.response?.data;
    const param = {
      projManageId:_this.projManageId,
      id:record.id,
      fileId:item?.fileId,
      name:item?.name,
    }
    _this.$rest.post(`/pre/projCredit/cust/saveCopyProjProductDocumentList`,param,undefined,'pre')
        .then(res => {
          if (res && res.code === '00000000') {
            _this.$Message.success('上传成功！')
            tableRefresh()
          } else {
            _this.$Message.error('上传失败！')
          }
        }).catch(error => {
      // 处理异常
      console.log('上传信息发生错误:' + error);
    })
  }
}

const deleteItem = (record,row) => {
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: `${langData.base.appframe.common.areYouSureToDeleteName.replace('{name}', record.name)}`,
    onOk: () => {
      _this.$rest.get(`/pre/projCredit/cust/deleteCopyProjProductDocumentList/${_this.projManageId}/${row.id}/${record.fileId}/${record.name}`)
          .then(res => {
            if (res && res.code === '00000000') {
              _this.$Message.success('删除成功！')
              tableRefresh()
            } else {
              _this.$Message.error('删除失败！')
            }
          }).catch(error => {
        // 处理异常
        console.log('删除信息发生错误:' + error);
      })
    },
    onCancel: () => {
    }
  });
}

const _renderProductDocumentList = () => {
  return (
      <DataTable
          dataFormId="credit-CopyProductDocumentList"
          formReady={formReady}
          dataReady={dataReady}
          selectionType="multiple"
          params={{projManageId: _this.projManageId}}
          contextPath = {'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  tableRefresh
})
</script>
<style lang='less'>
</style>

