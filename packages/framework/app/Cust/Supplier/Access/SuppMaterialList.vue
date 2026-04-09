<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {Fieldset} from "@amix/components";
import AddSuppMaterialPicker from './AddSuppMaterialPicker.vue'
import {reactive} from "vue";

let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object,
  objectId: String,
  objectType: String,
  readOnly: Boolean,
  getValue: Function
})

const state = reactive({
  custName:''
})

onMounted(() => {
  _this.$rest.get(`/cust/getCustData/${props.param.suppId}/ent`, null, null, 'cust').then((res) => {
    state.custName = res.custName;
  });
})

const formReady = (volist) => {
  _this.volist = volist;
  if (!props.readOnly){
    volist.addButton([{
          name: '新增',
          type: 'primary',
          onClick: addMaterial
        }, {
          name: '删除',
          type: 'primary',
          selectBind:true,
          onClick: removeFile
        }]
    )
  }
  volist.addButton([{
        name: '批量下载',
        type: 'secondary',
        onClick: downloadMethod
      }]
  )
  volist.setColumnTemplate('fileName', (text, record, i) => {
    let fileList = undefined
    if(record.fileId&&record.fileId.value){
      fileList = JSON.parse(record.fileId.value)
      return (<div>
            {fileList.map(item=>{
              return <div>
                <a onClick={() => fileOpen(item)}>{item.file_name}</a>
              </div>
            })}

          </div>
      )
    }else{
      return  <div></div>
    }

  });
  // 文件名称
  // volist.setColumnTemplate('fileName', (text, record, i) => {
  //   return (<a onClick={() => fileOpen(text, record, i)}>{text}</a>)
  // })
};

const fileOpen =(record) =>{
  _this.$previewDocument({fileId:record.file_id,fileName:record.file_name})
  
  // const baseFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.fileId}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.fileId}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: baseFileUrl
  // });
}

const addMaterial = () => {
  _this.$openModal(<AddSuppMaterialPicker suppId={props.param.suppId} objectId={props.param.objectId} objectType={props.param.objectType}/>, {
    title: '资质文件',
    defaultButton: true,
    width:'700px',
    onOk: (modal, component, btn) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          _this.volist.refresh();
        } else {
          _this.$Message.warn(err.message)
          // btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}

const removeFile = () => {
  const rows = _this.volist.getAllSelectedRows();
  const judges = rows.filter(item => item.dataSource === 'Cust');
  if (judges.length > 0) {
    _this.$Message.error('该附件为法人客户带出数据');
    return;
  }
  _this.$Modal.confirm({
    title: '提示',
    content: '是否确认删除？',
    okText: '确定',
    onOk: () => {
      _this.volist.deleteRows(rows).then(()=>{
        _this.volist.refresh();
      });
    }
  });
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const downloadMethod = () => {
  let selectedRows = _this.volist.getSelectedRows();
  if (selectedRows.length === 0) {
    selectedRows = _this.volist.getData()
  }
  const fileInfos = selectedRows.map((row) => JSON.parse(row.fileId.value));
  let fileIdList = [];
  fileInfos.forEach(item=>{
    fileIdList = fileIdList.concat(item);
  })
  const fileIds = fileIdList.map((row) => row.file_id);
  if (fileIds.length > 0) {
    if (fileIds.length > 1) {
      const params = {
        fileIds,
        downloadName : state.custName+currentDate()+'.zip'
      }
      _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config');
    }else {
      _this.$rest.download(`/file/opr/downloadFileByFileId/${fileIds[0]}`, 'get' ,{},{},{},'config');
    }
  }
}

const currentDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是从0开始的
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

const render = () => {
  return (
    <Fieldset legend="附件信息">
      <DataTable
      dataFormId="supplier-SuppMaterialList"
      formReady={formReady}
      selectionType="multiple"
      contextPath={'cust'}
      pageSize={15}
      params={{
        objectId: props.param.objectId,
        objectType: props.param.objectType
      }}
      />
    </Fieldset>
  )
}

defineExpose({
  tableRefresh
})
</script>

<style lang="less">

</style>
