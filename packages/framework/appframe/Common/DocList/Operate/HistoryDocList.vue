<template>
    <component :is='render'></component>
</template>
  
  <script setup lang="jsx">
  import {  GroupDataTable, Upload,DataTable } from '@amix/components';
  import {Checkbox} from 'ant-design-vue'
  import {h, onUnmounted, useAttrs} from 'vue';
  import { getAuditConfig } from '@/lib/rest'
  import { cache} from "@amix/tools"
  
  const props = defineProps({
    contextPath: {
      type: String,
      default: 'config'
    },
    showLegend: {
      type: Boolean,
      default: true
    }
  })
  const attrs = useAttrs()
  const _this = getCurrentInstance().proxy;
  let insThis = {}
  const state = reactive({
    uuid: '',
    isShow: true,
    selectGroup:[],
  });
  const {
    param,
    dataFormId,
    objectId,
    objectType,
    groupCode,
    extendsParams,
    readOnly,
    objectIntroField,
    groupNameField,
    procId
  } = attrs;
  insThis.dataFormIdThis = dataFormId || param?.dataFormId;
  insThis.objectIdThis = objectId || param?.objectId;
  insThis.objectTypeThis = objectType || param?.objectType;
  insThis.groupCodeThis = groupCode || param?.groupCode;
  insThis.extendsParamsThis = extendsParams || param?.extendsParams;
  insThis.readOnlyThis = readOnly || insThis.readOnlyThis;
  insThis.objectIntroField = objectIntroField || param?.objectIntroField;
  insThis.groupNameField = groupNameField || param?.groupNameField;
  insThis.procId = procId||param?.procId;
  insThis.taskId = insThis.extendsParamsThis?.taskId;
  insThis.taskName = insThis.extendsParamsThis?.taskName;
  insThis.taskDefKey = insThis.extendsParamsThis?.taskDefKey;
  insThis.defaultExpandAllRows = true;
  insThis.enableMultiFile = 'enableMultiFile';
  insThis.operatorField = 'operator';
  insThis.hiddenColFields = ['objectNodeIntro', 'enableMultiFile', 'fileSize', 'name', 'versionCode', '__key',
    'importance', 'updatedTime', 'updatedBy', 'updatedOrgName', 'updatedUserName'];
    onUnmounted(()=>{

})

  onUnmounted(() =>{
    Object.keys(insThis).map(key => {
      insThis[key] = null
    })
    insThis = null
    Object.keys(state).map(key => {
      state[key] = null
    })
  })

  const formReady = (voList) => {
    insThis.voList = voList;
  
    insThis.voList.setMergeColumns(['objectIntro','itemName'])
    const selectColumn= {
        title: '1',
        key: 'selection',
        width:'50px',
        align:'center',
        render: (text, record) => {
          return (
            <Checkbox value={record.objectIntro} onChange={selectRow} checked={state.selectGroup.includes(record.objectIntro)}/>
          )
        }
      }
      insThis.voList.getColumns().unshift(selectColumn)

      insThis.voList.setMergeColumns(['selection'], 'objectIntro')
    if (!insThis.readOnlyThis) {
      insThis.voList.setColumnTemplate('name', (text, record) => {
        if (text) {
          return (<><a onClick={() => eyePreviewFile(record)}>{text}</a><Icon type='gy-download'style={{marginLeft:'10px'}} onClick={()=>downloadItem(record)}/></>)
        } else {
          return null;
        }
      })
      const operationColumn= {
        title: '操作',
        key: 'operation',
        width: 80,
        render: (text, record) => {
          return (
            <div>
            <Upload style={{ display: !insThis.taskName ? 'block' : 'none' }}
              action={`/file/opr/uploadMultiFileInSingleItem/${record.itemId}/${insThis.objectTypeThis}/null`}
              onChange={uploadFile}
              name={'上传'}
              classType={'link'}
              contextPath={props.contextPath}
            />
            <Upload style={{ display: insThis.taskName ? 'block' : 'none' }}
              action={`/file/opr/uploadFlowMultiFileInSingleItem`}
              onChange={uploadFile}
              name={'上传'}
              classType={'link'}
              contextPath={props.contextPath}
              data={{itemId:record.itemId,objectType:insThis.objectTypeThis,taskDefKey:insThis.taskDefKey,taskName:insThis.taskName}}
            />
          </div>
          )
        }
      }
      insThis.voList.addColumn(operationColumn)
      insThis.voList.setMergeColumns(['operation'], 'objectIntro')
    } else {
      insThis.voList.setColumnTemplate('name', (text, record) => {
        if (text) {
          return (<><a onClick={() => eyePreviewFile(record)}>{text}</a><Icon type='gy-download' style={{ marginLeft: '10px',marginTop:'5px' }} onClick={() => downloadItem(record)} /></>)
        } else {
          return null;
        }
      })
  
    }
    insThis.voList.addButton([{
        name:'批量下载',
        onClick:batchDownload,
        type:'primary'
      }])
  
  }
  
  const dataReady = (voList) => {
  
  }
  
  const eyePreviewFile = (record) => {
    _this.$previewDocument({fileId:record.fileId,fileName:record.name})

    // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`, true, 'config')
    // _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', { url: fileUrl })
  }
  
  const uploadFile = (fileStatus) => {
    if (fileStatus === "done") {
      _this.$Message.success(langData.base.appframe.common.uploadSuccessful);
      tableRefresh();
    } else if (fileStatus === "error") {
      _this.$Message.error(langData.base.appframe.common.uploadFailed);
      tableRefresh();
    }
  }
  const batchDownload=()=>{
    let fileIds = insThis.voList.getData().filter(i=>state.selectGroup.includes(i.objectIntro)&&i.fileId).map(i=>i.fileId)
        if(fileIds.length==0){
        _this.$Message.warn('请至少选择一条！')
        return ;
    }
    const params = {
      fileIds
    }
    _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config').then(res=>{
      _this.$Message.success('下载成功！')
    }).catch(e=>{
      _this.$Message.error(e.message||'下载失败！')
    })
  }
  const beforeDownloadFile = (row) => {
    return new Promise((resolve, reject) => {
      if (!row.fileId) {
        reject(new Error());
      } else {
        _this.$rest.get(`/file/opr/uuid/${row.fileId}`, {}, {}, props.contextPath).then(res => {
          resolve({
            action: `/file/opr/downloadFile/${res?.data}`
          });
        }).catch(error => {
          reject(new Error(error));
          _this.$Message.error(langData.base.appframe.common.fileExpired);
        });
      }
    });
  }
  const selectRow = (e)=>{
    let value = e.target.value;
    if(value==='__all'){
      let allGroup = Array.from(new Set(insThis.voList.getData().map(i=>i.objectIntro)))
      if(state.selectGroup.length>0&&state.selectGroup.length===allGroup.length){
        state.selectGroup = []
      }else{
        state.selectGroup =allGroup
      }
      return;
    }
    if(state.selectGroup.includes(value)){
      state.selectGroup = state.selectGroup.filter(item=>item!==value)
    }else{
      state.selectGroup.push(value)
    }
  
  }
  const downloadItem = (row)=>{
    // 点击行为审计
    const data = {
          behaviorName: '下载',
          pageRoute: window.location.hash?.split('?')[0].substr(2),
          behaviorClass: 'Click',
          behaviorContentClass: 'Button'
      };
      // 未登录不发送请求
      let userInfo=cache.getUser();
      if (userInfo && JSON.stringify(userInfo) != '{}') {
          getAuditConfig(data)
      }
    
  _this.$rest.download(`/file/opr/downloadFileByFileId/${row.fileId}`, 'get' ,{},{},{},'config');
}
  const deleteItem = (row) => {
    _this.$Modal.confirm({
      title: langData.base.appframe.common.deleteConfirm,
      content: `${langData.base.appframe.common.areYouSureToDeleteName.replace('{name}', row.name)}`,
      onOk: () => {
        insThis.voList.deleteRows([row]).then(ret => {
          console.log(ret);
        });
      },
      onCancel: () => {
      }
    });
  }
  
  const headerCell = (row,context)=>{
    return <th  style={{minWidth:'50px',textAlign:'center'}}><Checkbox value={'__all'} onChange={selectRow} checked={state.selectGroup.length>0&&state.selectGroup.length===Array.from(new Set(insThis.voList.getData().map(i=>i.objectIntro))).length}/></th>
  }
  const tableRefresh = () => {
    insThis.voList.refresh();
  }
  
  const render = () => {
    if (props.showLegend) {
      return <div>
        <Fieldset legend={attrs.legend || '附件上传'} showArrow={true} expanded={attrs.expanded || true}>
          <DataTable
            dataFormId={insThis.dataFormIdThis ? insThis.dataFormIdThis : 'common-CmonSimpleDocListItemList'}
            params={{
              objectId: insThis.objectIdThis,
              objectType: insThis.objectTypeThis,
              groupCode: insThis.groupCodeThis,
              procId: insThis.procId
            }}
            headerCell={{
              'selection':headerCell
            }}
            closeSelection={true}
            formReady={formReady}
            dataReady={dataReady}
            contextPath={props.contextPath}
            pageSize={0}
            resizable={false}
          />
        </Fieldset>
      </div>;
    } else {
      return <div>
        <DataTable
            dataFormId={insThis.dataFormIdThis ? insThis.dataFormIdThis : 'common-CmonSimpleDocListItemList'}
            params={{
              objectId: insThis.objectIdThis,
              objectType: insThis.objectTypeThis,
              groupCode: insThis.groupCodeThis,
              procId: insThis.procId
            }}
            headerCell={{
              'selection':headerCell
            }}
            closeSelection={true}
            formReady={formReady}
            dataReady={dataReady}
            contextPath={props.contextPath}
            pageSize={0}
             resizable={false}
          />
      </div>;
    }
  
  }
  
  </script>
  <style lang='less'>
  @import url('./style/index.less');
  
  .ro-docListTable-marginLeft {
    margin-left: 28px;
  }
  
  .ro-docListTable-marginLeft .ro-docListTable-marginLeft {
    margin-left: unset;
  }
  </style>
  