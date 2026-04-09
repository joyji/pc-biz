<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable, Tooltip, rest,Button} from '@amix/components';
import ZdBaseManualInfo from "./ZdBaseManualInfo.vue";
import ZdBaseSystemInfo from "./ZdBaseSystemInfo.vue";
import ZdBaseCancalInfo from "./ZdBaseCancalInfo.vue";
import {onMounted, reactive} from 'vue';

const props = defineProps(["param"])
const state = reactive({
  adSearchTerm: {},
  loading: true,
  uploadFlag:true
})
const _this = getCurrentInstance().proxy;
_this.operationFunction = {
  code: 'operation',
  cb: (text, record, i) => {
    if(record.submittedState === 'Finish') {
      return (
          <div>
            <Button style={{border: "0px"}} onClick={() => downloadGYFile(record)}>下载登记证明</Button>&nbsp;
          </div>
      )
    }
  }
};
onMounted(() => {
  state.adSearchTerm = {'submittedState': {value: 'Fail', __opt: "Equal"}}
  state.loading = false;
})

_this.operationObject = {
  title: '操作',
  key: 'operation'
};

const downloadFile = (item)=>{
  _this.$rest.download(`/file/opr/downloadFileByFileId/${item.fileId}`, 'get' ,{},{},'default','config').then(res=>{
    _this.$Message.success('下载成功！')
  }).catch(e=>{
    _this.$Message.error(e.message||'下载失败！')
  })
}
const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '报送',
    type: 'primary',
    onClick: submit,
    permissionCode: 'B129'
  },{
    name: '无需推送',
    type: 'primary',
    onClick: refuseSubmit,
    permissionCode: 'B131'
  },{
    name: '人工登记',
    type: 'primary',
    onClick: manualRegistration,
    permissionCode: 'B130'
  },{
    name: '修改',
    type: 'primary',
    onClick: modify,
    permissionCode: 'B134'
  },{
    name: '删除',
    type: 'primary',
    onClick: remove,
    permissionCode: 'B133'
  },{
    name: '一键注销',
    type: 'primary',
    onClick: cancel,
    permissionCode: 'B136'
  },{
    name: '下载登记证明',
    type: 'primary',
    onClick: downloadGYFile,
    permissionCode: 'B132'
  },{
    name: '导出',
    type: 'primary',
    onClick: exportList,
    permissionCode: 'B135'
  }
  ]);
  
  _this.volist.setColFixed(['zdBatchNo'], "left"); 
  _this.volist.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb);
  _this.volist.setColumnTemplate('fileList',(text,record,index)=>{
    if(text){
      return (<div >
        {text.map(item=><Tooltip title={item.fileName} ><div style={{width:'350px',textOverflow:'ellipsis',overflow:'hidden'}}><a onClick={()=>downloadFile(item)}>{item.fileName}</a></div></Tooltip>)}
      </div>)
    }

  });


  _this.volist.setColumnTemplate('componentsFileList',(text,record,index)=>{
    if(text){
      return (<div >
        {text.map(item=><Tooltip title={item.fileName} ><div style={{width:'350px',textOverflow:'ellipsis',overflow:'hidden'}}><a onClick={()=>downloadFile(item)}>{item.fileName}</a></div></Tooltip>)}
      </div>)
    }

  });
  _this.volist.setColumnTemplate('submittedState',(text,record,index)=>{
    if (record.submittedResp === null || record.submittedResp === '' || record.submittedState === 'Finish') {
      return (<div >
        {text}
      </div>);
    } else {
      return (<div >
        <Tooltip title={'【响应报文】' + record.submittedResp + '——————————————————————————————————【请求报文】' + record.submittedReq} ><div style={{width:'350px',textOverflow:'ellipsis',overflow:'hidden'}}><a>{text}</a></div></Tooltip>
      </div>);
    }
  })
  
}

const submit = () => {
  const rows = _this.volist.getAllSelectedRows();
  if (rows.length === 0) {
    _this.$Notify.error({
      message: '请选择要报送的数据！'
    });
  } else {
    var list = [];
    const rows = _this.volist.getAllSelectedRows();
    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      if (row.submittedState !== "Wait" && row.submittedState !== "Fail" && row.submittedState !== "NeedntPush") {
        return _this.$Notify.error({
          message: '只能选择推送失败、待推送或无需推送的数据进行推送。'
        });
      }
      list.push(row.zdBaseId)
    }
    _this.$openLoading();

    _this.$rest.post('/zd/submit', {
      'zdBaseIds': JSON.stringify(list)
    },undefined,"mid").then(data => {
      _this.$closeLoading();
      if (data === '0') {
        _this.$Message.success('推送成功！');
      } else if (data === '1') {
        _this.$Message.error('推送失败');
      } else if (data === '-1' || data == -1) {
        _this.$Message.success('数据正在推送中，请稍后查看！');
      } else {
        _this.$Message.error(data);
      }
      _this.volist.refresh();
    }).catch(e => {
      _this.$Message.error(e.message);
      _this.$closeLoading();
    });
  }
}

const refuseSubmit = () => {
  const rows = _this.volist.getAllSelectedRows();
  if (rows.length === 0) {
    _this.$Notify.error({
      message: '请至少选中一条记录'
    });
  } else {
    var list = [];
    const rows = _this.volist.getAllSelectedRows();
    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      if (row.submittedState !== "Wait" && row.submittedState !== "Fail") {
        return _this.$Notify.error({
          message: '只能选择推送失败或待推送的数据进行操作。'
        });
      }
      list.push(row.zdBaseId)
    }
    _this.$Modal.confirm({
      title: '提示',
      content: '确认无需推送？',
      okText: '确定',
      onOk: () => {
        _this.$rest.post('/zd/refuseSubmit', {
          'zdBaseIds': JSON.stringify(list)
        },undefined,"mid").then(data => {
          if (data > 0) {
            _this.$Message.success('更新成功');
            _this.volist.refresh();
          } else {
            _this.$Message.error('更新失败');
          }
        }).catch(e => {
          _this.$Message.error(e.message);
        });
      }
    });
  }
}

const zdBaseManualInfoRef = ref({});
const manualRegistration = () => {
  const modalRef=_this.$openModal(<ZdBaseManualInfo ref={zdBaseManualInfoRef}  updateUploadFlag={updateUploadFlag}/>, {
    title: '人工登记',
    class: 'deliveryModal',
    width:'980px',//设置宽度，用来正常展示文件拖拽框及其提示文本
    footer: [
      <>
      <Button 
          type="primary"
          onClick={() => zdBaseManualInfoRef.value.downloadFiles()}
        >下载财产要素模板</Button>
        <Button
          key="ok"
          type="primary"
          onClick={() => save(modalRef)}
        >一键报送</Button>
        <Button
          key="reset"
          disabled={false}
          loading={false}
          onClick={() => { modalRef.close() }}
        >关闭</Button>
      </>
    ],
    onCancel: () => {
    }
  });
}

const save = (modalRef) => {
  const zdBaseManualInfoRefValue = zdBaseManualInfoRef.value;
  if (state.uploadFlag ){
    if(zdBaseManualInfoRefValue.isUploading.count==0){
      _this.$openLoading('推送中...',3000,{maxHeight:'unset',height: '90vh'})
      zdBaseManualInfoRefValue.saveZdBaseInfo((err, value) => {
        if (!err) {
          zdBaseManualInfoRefValue.checkPushResult(value).then(result=>{
            if (result){
              _this.$Message.error('推送成功')
            }else {
              _this.$Message.error('推送失败')
            }
            modalRef.close();
            _this.volist.refresh();
            _this.$closeLoading()
          }).catch(e => {
            modalRef.close();
            _this.volist.refresh();
            _this.$closeLoading()
          })

        }else {
          if(err.message){
            _this.$Message.error(err.message)
          }else {
            _this.$Message.error('推送失败')
          }
          _this.$closeLoading()
        }
      })
    }
    // else{
    //   _this.$Message.info('文件上传中，请稍等...')
    // }
  }
  else {
    _this.$Message.error('文件上传失败,请优先处理文件')
    _this.$closeLoading()
  }

}

const updateUploadFlag = (value) => {
  state.uploadFlag = value;
}



const cancel = () => {
  const rows = _this.volist.getAllSelectedRows();
  if (rows.length === 0) {
    _this.$Notify.error({
      message: '请选择要注销的数据！'
    });
  } else {
    var list = [];
    const rows = _this.volist.getAllSelectedRows();
    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      // if (row.submittedState !== "Finish") {
      //   console.log('row.submittedState' + row.submittedState)
      //   return _this.$Notify.error({
      //     message: '只能选择推送成功的数据进行注销。'
      //   });
      // }
      list.push(row.zdBaseId)
    }
    _this.$openModal(<ZdBaseCancalInfo zdBaseIds={JSON.stringify(list)}/>, {
      title: '一键注销',
      defaultButton: true,      
      onOk: (modal, component, btn) => {
        _this.$openLoading('处理中...',5000);
        component.cancelZdBaseInfo().then(res=>{
          modal.close();
          _this.$closeLoading()
          _this.volist.refresh();
          if (res === '0') {
            _this.$Message.success('推送成功！');
          } else if (res === '1') {
            _this.$Message.error('推送失败');
          } else {
            _this.$Message.success('数据正在推送中，请稍后查看！');
          }
        }).catch(e=>{
          btn.setLoading(false);
          _this.$closeLoading()
        })
      },
      onCancel: () => {
      }
    });
  }
}

const exportList = (record) => {
  _this.volist.exportExcel(true, '中登登记记录' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx');
}
const zdBaseManualInfoModifyRef = ref({});
const modify = () => {
  const records = _this.volist.getAllSelectedRows();
  if (records.length !== 1) {
    _this.$Notify.error({
      message: '请选择一条要操作的记录！'
    });
    return;
  }
  
  
  const record = records[0];
  if (!(record.submittedState === 'Wait' || record.submittedState === 'Fail' || record.submittedState === 'NeedntPush')) {
    _this.$Message.error('仅可修改推送失败/待推送/无需推送的数据。')
    return;
  }


  if(record.registeredType !== 'Cancel'){
    const modalModifyRef=_this.$openModal(<ZdBaseManualInfo ref={zdBaseManualInfoRef} zdBaseId={record.zdBaseId} modifyFlag={true} submittedMethod={record.submittedMethod} updateUploadFlag={updateUploadFlag} />, {
      title: '修改',
      width:'980px',//设置宽度，用来正常展示文件拖拽框及其提示文本
      defaultButton: false,
      okText: '一键报送',
      footer: [
        <>
          <Button
              type="primary"
              onClick={() => zdBaseManualInfoRef.value.downloadFiles()}
          >下载财产要素模板</Button>
          <Button
              key="ok"
              type="primary"
              onClick={() => save(modalModifyRef)}
          >一键报送</Button>
          <Button
              key="reset"
              disabled={false}
              loading={false}
              onClick={() => { modalModifyRef.close() }}
          >关闭</Button>
        </>
      ],
      onCancel: () => {
        _this.volist.refresh();
      }
    });
  } else if (record.registeredType === 'Cancel') {
    let list = new Array();
      list.push(record.zdBaseId);
      _this.$openModal(<ZdBaseCancalInfo zdBaseId={record.zdBaseId} modifyFlag='true' zdBaseIds={JSON.stringify(list)} />, {
        title: '修改',
        defaultButton: true,
        okText: '一键报送',
        onOk: (modal, component, btn) => {
          component.cancelZdBaseInfo().then(res=>{
            modal.close();
            _this.volist.refresh();
          }).catch(e=>{
            _this.volist.refresh();
            btn.setLoading(false);
          })
        },
        onCancel: () => {
          _this.volist.refresh();
        }
    });
  }
}

const remove = () => {
  const records = _this.volist.getAllSelectedRows();
  if (records.length === 0) {
    _this.$Notify.error({
      message: '请选择要操作的记录！'
    });
    return;
  }
  for (let index = 0; index < records.length; index++) {
    const record = records[index];
    if (!((record.submittedMethod === 'Manual') && (record.submittedState === 'Wait' || record.submittedState === 'Fail' || record.submittedState === 'NeedntPush'))) {
      _this.$Message.error('仅可删除推送失败/待推送/无需推送的人工报送数据。')
      return;
    }
  }

  _this.$Modal.confirm({
    title: '提示',
    content: '确认删除？',
    okText: '确定',
    onOk: () => {
      _this.volist.deleteRows(records);
    }
  });
}

const downloadGYFile = () => {

  const records = _this.volist.getAllSelectedRows();
  if (records.length !== 1) {
    _this.$Notify.error({
      message: '请选择一条要操作的记录！'
    });
    return;
  }
  
  const record = records[0];
  if (record.submittedState !== 'Finish') {
    _this.$Notify.error({
      message: '仅可下载推送成功的记录。'
    });
    return;
  }

  _this.$openLoading('下载中...')

  let fileIds;
  if (record.fileList.length === 0) {
    fileIds = new Array();
  } else {
    fileIds = record.fileList.map(i=>i.fileId)
  }

  if (record.zdcertFileId === null || record.zdcertFileId === '') {
    _this.$rest.get(`/zd/downloadGYFile/${record.zdBaseId}`,{},undefined,"mid").then(res=>{
      record.zdcertFileId = res;
      fileIds.push(res);
      downLoad(fileIds, record);
    }).catch(e=>{
      _this.$Message.error(e.message||'下载失败！')
      _this.$closeLoading()
    })
  } else {
    fileIds.push(record.zdcertFileId);
    downLoad(fileIds, record);
  }
}

const downLoad = (fileIds, record) =>{
  const params = {
    fileIds,
    downloadName:`${record.custName}_${dayjs().format('YYYY-MM-DD')}.zip`
  }
  _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config').then(res=>{
    _this.$Message.success('下载成功！')
  }).catch(e=>{
    _this.$Message.error(e.message||'下载失败！')
  })

  _this.$closeLoading()
}

const render = () => {
  if (state.loading) {
    return null;
  }
  return <DataTable
      dataFormId="zd-ZdBaseList"
      formReady={formReady}
      autoScroll={true}
      contextPath="mid"
      adSearchTerm={state.adSearchTerm}
      openAdSearch={true}
      majorKey={'zdBaseId'}
      pageSize={20}
      operationFunction={_this.LinkedTemplate}
      operationObject={_this.operationObject}
      selectionType="multiple"
      disIndexColumn={true}
      hiddenTooltipColumns={['fileList','custName','componentsFileList']}
  />;
}

</script>
<style lang='less'>

</style>
