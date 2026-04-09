<template>
  <component :is='_renderQualsMaterials'></component>
</template>

<script lang="jsx" setup>

import QualsMaterialsInfo from './QualsMaterialsInfo.vue'
import QualsMaterialsHisInfo from './QualsMaterialsHisInfo.vue'
import dayjs from 'dayjs'; // 引入日期格式插件

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param : Object
})

const state = reactive({
  model: null,
  hasInit:false
})

onBeforeMount(()=> {
  _this.$rest.get(`/qualsMaterials/initQualsMaterials/${props.param.id}/${props.param.customerType}`, /* 请求参数 */{},undefined,'cust')
          .then(res => {
            state.hasInit=true
            if (res) {
              insThis.Message.success(langData.base.appframe.common.saveSuccess) // 请求成功提示
            } else {
              insThis.Message.error(langData.base.appframe.common.saveFailed) // 请求失败提示
            }
          })
          .catch(error => {
           
          })
});

const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.addButton(
    [
      {
      name: '查看历史上传',
      onClick: openHisModel
    },
    {
      name: '批量下载',
      onClick: batchDowload
    }]
  )


}

const fileNameOpen =(item) =>{
  _this.$previewDocument({fileId:item.fileId,fileName:item.name})
  // const fileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.materialId}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.fileName}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: fileUrl
  // });
}

const batchDowload = () => {
  let fileIds = [];
  let downloadName = []
  if (insThis.voList.getSelectedRows().size() === 0 && insThis.voList.getData().size()>0) {
    //未选中下载所所有
    insThis.voList.getData().forEach(row => {
      if (row.materialId) {
        fileIds= fileIds.concat(row.materialId.split(','))
        const fileList = row.fileList;
        fileList.forEach(item => {
          downloadName.push(item.name)
        })
        }
    })
  } else if (insThis.voList.getSelectedRows().size() > 0){
    //选中下载选中的
    insThis.voList.getSelectedRows().forEach(row => {
      if (row.materialId) {
        fileIds = fileIds.concat(row.materialId.split(','))
          const fileList = row.fileList;
        fileList.forEach(item => {
          downloadName.push(item.name)
        })
      }
    })
  }

  if (fileIds.size() == 0) {
    _this.$Message.warn('无可下载文件')
    return
  }
  if(fileIds.length > 1 ){
    downloadName = props.param.custName + _this.$dayjs(new Date()).format('YYYYMMDD') + '.zip'
  }
  const params = {
    fileIds,downloadName
  }
  _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
}

const dataReady = (voList) => {
  if (!props.param.readOnly) {
    insThis.voList.setColumnTemplate('operation', (text, record, i) => {
      return <div>
        <a onClick={() => toUpload(record)}>上传</a><br />
      </div>;
    });
  }
    insThis.voList.setColumnTemplate('fileName', (text, record, i) => {
    if(record.fileList){
return <div>{record.fileList?.map(item=>{
      return <div><a onClick={() => fileNameOpen(item)}>{item.name}</a></div>
    })}</div>
    }else{
      return null
    }
    
  })
  insThis.voList.setColumnTemplate('fileType',(text,record)=>{
    if(record && 'MUST' === record.isMust)
    return (<div>{true&&<span style={{color:'red'}}>*</span>}{text}</div>)
  })
};
const toUpload = (record) =>{
_this.$openModal(<QualsMaterialsInfo param = {{id : null, custId:props.param.id,dicType:record.fileType,fileCode:record.fileCode,customerType:props.param.customerType,isMust:record.isMust,sortCode:record.sortCode}}/>, {
    title: '上传资质文件',
    width:'50%',
    defaultButton: true,
    onOk: (modal, component) => {
      
      component.saveQualsMaterialsInfo((errors, values) => {
        if (!errors) {
          if(!record.materialId){
              insThis.voList.deleteRow(record,false)
          }
          modal.close()
          tableRefresh()
        }
      })
    },
  }
)
}
const closeModel= ()=>{
  state.model.close()
}

const openHisModel =()=>{
  if (insThis.voList.getSelectedRows().size() === 0){
    state.model = _this.$openModal(<QualsMaterialsHisInfo param = {{temp: '1',custId:props.param.id,fileType:['null'],closeModel:closeModel,custName:props.param.custName}} />, {
      title: '查看历史上传',
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        component.save((errors, values) => {
          if (!errors) {
            modal.close()  // 请求成功处理
          }
        })
      },
      refresh:() => {/* 保存后刷新处理 */}
    })
  } else {
    let arr = [];
    insThis.voList.getSelectedRows().forEach(row => arr.push(row.fileType))
    const record = insThis.voList.getSelectedRows()[0]
    state.model = _this.$openModal(<QualsMaterialsHisInfo param = {{temp: '2',custId:record.custId,fileType:arr,closeModel:closeModel,custName:props.param.custName}} />, {
      title: '资质文件',
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        component.save((errors, values) => {
          if (!errors) {
            modal.close()  // 请求成功处理
          }
        })
      },
      refresh:() => {/* 保存后刷新处理 */}
    })
  }
}

const deleteQualsMaterials = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      insThis.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const _renderQualsMaterials = () => {
  return (
      state.hasInit && <DataTable
         dataFormId="cust-QualsMaterials"
         formReady={formReady}
         dataReady={dataReady}
         selectionType="multiple"
         params={{id: props.param.id}}
         contextPath={'cust'}
      />
  )
}
</script>
<style lang='less'>
</style>

