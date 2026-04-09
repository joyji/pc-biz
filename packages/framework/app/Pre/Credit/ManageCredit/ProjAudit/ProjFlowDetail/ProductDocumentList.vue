<template>
  <component :is='_renderProductDocumentList'></component>
</template>

<script lang="jsx" setup>

import {Button} from "@amix/components";

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps(["param", "reading"])

insThis.projManageId = props.param.projManageId || props.projManageId
const state = reactive({
  readOnly: props.reading
})
onUnmounted(()=>{

})
const formReady = (voList) => {
  insThis.voList = voList
  if(props.reading){
    insThis.voList.setColumnTemplate('fileList', (text, record, i) => {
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
    insThis.voList.setColumnTemplate('fileList', (text, record, i) => {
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
  insThis.voInfo = voInfo
  if (!state.readOnly) {
    insThis.voList.setColumnTemplate('operation', (text, record, i) => {
      return <div class='proDocListOperation'>
        <Upload name={'上传'} 
                classType={'link'}
                contextPath={'config'}
                fileListNumber={5}
                showUploadList={false}
                action={"/file/opr/uploadFile/simple"}
                onChange={(a, b, c) => uploadOnChange(a, b, c, record)}
                disabled={false}
                customDocumentSuffix={['.pdf', '.png', '.jpg', '.gif', '.doc', '.docx', '.zip']}
                style={{display:'inline-block',width:'45px',textAlign:'center'}}
                />
      </div>;
    });
  }
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const uploadOnChange = (handleType, file, obj, record) => {
  if (handleType === 'done') {
    const item = file?.response?.data;
    const param = {
      projManageId:insThis.projManageId,
      id:record.id,
      fileId:item?.fileId,
      name:item?.name,
    }
    _this.$rest.post(`/pre/projCredit/cust/saveProjProductDocumentList`,param,undefined,'pre')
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
const downloadItem = (row)=>{
  _this.$rest.download(`/file/opr/downloadFileByFileId/${row.fileId}`, 'get' ,{},{},{},'config');
}
const deleteItem = (record,row) => {
  if (record.name === null) return;
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: `${langData.base.appframe.common.areYouSureToDeleteName.replace('{name}', record.name)}`,
    onOk: () => {
      _this.$rest.get(`/pre/projCredit/cust/deleteProjProductDocumentList/${insThis.projManageId}/${row.id}/${record.fileId}/${record.name}`)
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
          dataFormId="credit-productDocumentList"
          formReady={formReady}
          dataReady={dataReady}
          selectionType="multiple"
          simpleTable={true}
          params={{projManageId: insThis.projManageId,
            taskDefKey:props.param?.workflowTask?.taskDefKey
          }}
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

