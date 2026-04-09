<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Upload} from "@amix/components"
import { truncateString } from '@/utils/functions';

const _this  = getCurrentInstance().proxy

const props = defineProps(['param']);

onMounted(() => {
  console.log("FulfilAdd页·······")
  console.log(props.param)
})

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue("caseId", props.param.caseId);
  const closingMethod = _this.voInfo.getValue('closingMethod');
  if (closingMethod !== null && closingMethod !== undefined){
    closingMethodVis(closingMethod)
  }

  _this.voInfo.setItemOnChange('closingMethod', (val) => {
    closingMethodVis(val)
  })
}

const closingMethodVis = (val) => {
  if(val === null || val === undefined){
    _this.voInfo.setItemVisible('finalDate',false);
    _this.voInfo.setItemVisible('completeDate',false);
    _this.voInfo.setItemRequired('finalDate',false);
    _this.voInfo.setItemRequired('completeDate',false);
  }else if(val === 'Current'){
    _this.voInfo.setItemVisible('finalDate',true);
    _this.voInfo.setItemRequired('finalDate',true);
    _this.voInfo.setItemVisible('completeDate',false);
    _this.voInfo.setItemRequired('completeDate',false);
  }else if(val === 'Finish'){
    _this.voInfo.setItemVisible('finalDate',false);
    _this.voInfo.setItemRequired('finalDate',false);
    _this.voInfo.setItemVisible('completeDate',true);
    _this.voInfo.setItemRequired('completeDate',true);
  }
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}

const validate = (cb) => {
  return _this.voInfo.validate(cb);
}

const getData = () => {
  return  _this.voInfo.getData()
}

const fileDataReady = (voList) => {

}

const fileFormReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('docName', (text, record, i) => {
    let {truncatedStr,showTooltip} = truncateString(text, 55)
          return <>{showTooltip?<Tooltip title={text}><a onClick={() => look(record)}>{truncatedStr}</a></Tooltip>:<a onClick={() => look(record)}>{record.docName}</a>}</>
  });
  _this.voList.addTemplate([
    <Upload
        action={`/lawsuitcase/upload`}
        onChange={onChangeUploadFile}
        name={"上传"}
        buttonType={'上传'}
    />
  ])
  _this.voList.addButton([{
        name: '删除',
        type: 'secondary',
        selectBind: true,
        onClick: del
      },{
        name: '批量下载',
        type: 'secondary',
        onClick: downloadMethod
      }]
  )
}

const del = () => {
  _this.$Modal.confirm({
    title: '删除提示',
    content: '是否确认删除',
    onOk: () => {
      let selectedRows = _this.voList.getSelectedRows();
      let feeDocIds = selectedRows.map(item=>item.feeDocId);
      if (feeDocIds.length > 0) {
        _this.$rest.post('/lawsuitcase/delCaseDoc',
            feeDocIds
        ).then((res) => {
          _this.voList.removeRows(selectedRows);
        }).catch(e => {
          _this.$Notify.error(e.message);
        });
      }else{
        _this.voList.removeRows(selectedRows);
      }
    },
    onCancel() {
    }
  })

}

const currentDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0'); // 月份是从0开始的
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

const downloadMethod = () => {
  let selectedRows = _this.voList.getSelectedRows();
  if (selectedRows.length === 0) {
    selectedRows = _this.voList.getData()
  }

  const fileIds = selectedRows.map((row) => row.fileId);
  if (fileIds.length > 0) {
    if (fileIds.length > 1) {
      const params = {
        fileIds,
        downloadName : props.param.customerName+"-"+currentDate()+'.zip'
      }
      _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config').then(res=>{
        _this.$Message.success('下载成功！')
      }).catch(e=>{
        _this.$Message.error(e.message||'下载失败！')
      });
    }else {
      _this.$rest.download(`/file/opr/downloadFileByFileId/${fileIds[0]}`, 'get' ,{},{},{},'config').then(res=>{
        _this.$Message.success('下载成功！')
      }).catch(e=>{
        _this.$Message.error(e.message||'下载失败！')
      });
    }
  }
}


const look = (record) => {
  _this.$previewDocumentOnModal({ fileId: record.fileId, fileName: record.docName })
}

const downLoad = (text, record, i) => {
  _this.$rest.download(`/lawsuitcase/download/${record.fileId}`, "get", {}, undefined, 'default', 'after');
}


const onChangeUploadFile = (handleType, file, obj) => {
  console.log("上传回调")
  console.log(handleType, file, obj)
  if (handleType === 'done') {
    if (obj.fileList && obj.fileList.length > 0) {
      const item = obj?.fileList?.[0]?.response?.data;
      const feeId = _this.voInfo.getData().feeId;
      const doc = {'docName':item?.fileName,'fileId':item?.fileId,'createdName':item?.createdBy,
        'createdTime':item?.createdTime,'relationType':'fulfill'}
      _this.voList.addRow(doc)
    }
  }
}

const getDocListData = () => {
  return _this.voList.getData()
}

const _render = () => {
  return (
      <div>
        <DetailInfo
            dataFormId="lawsuitcase-fulfilAdd"
            dataReady={dataReady}
            contextPath="after"
            params={{fulfitId:props.param.fulfitId}}
        />
        <Fieldset legend="附件">

          <DataTable
              dataFormId="lawsuitcase-file_upload"
              formReady={fileFormReady}
              dataReady={fileDataReady}
              contextPath="after"
              selectionType="multiple"
              canSelect={true}
              params={{ relationId: props.param.fulfitId }}
          />
        </Fieldset>
      </div>

  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  save,
  validate,
  getDocListData
})
</script>
<style lang='less'>

</style>
