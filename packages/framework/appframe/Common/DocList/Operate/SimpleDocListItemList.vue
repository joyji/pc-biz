<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {  GroupDataTable, Upload,DataTable } from '@amix/components';
import {Checkbox, Tooltip} from 'ant-design-vue'
import { truncateString } from '@/utils/functions';
import {h, nextTick, onUnmounted, useAttrs} from 'vue';
import dayjs from "dayjs";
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
  },
  downloadName:{
    type:[Function,String],
  },
  hiddenSerial:{
    type:Boolean
  },
  itemCodePermission:{
    tpye:Function
  },
  // 自定义显示属性，通过参数控制上传和删除按钮的显示，区分itemCodePermission的控制。
  // itemCodePermission仅仅是通过已上传文件的itemCode进行判断，对于没有上传过文件的文件类型没办法控制上传或删除按钮的显示
  custShowProps:{
    tpye:Function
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
  objectGroup,
  readOnly,
  uniqueCodeField,
  groupNameField,
} = attrs;

insThis.dataFormIdThis = dataFormId || param?.dataFormId;
insThis.objectIdThis = objectId || param?.objectId;
insThis.objectTypeThis = objectType || param?.objectType;
insThis.groupCodeThis = groupCode || param?.groupCode;
insThis.extendsParamsThis = extendsParams || param?.extendsParams;
insThis.readOnlyThis = readOnly || insThis.readOnlyThis;
insThis.uniqueCodeField = uniqueCodeField || param?.uniqueCodeField;
insThis.groupNameField = groupNameField || param?.groupNameField;
insThis.taskDefKeyThis = attrs.taskDefKey||param?.taskDefKey;
insThis.procDefKeyThis = attrs.procDefKey||param?.procDefKey;;
insThis.objectGroupThis = objectGroup;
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


  insThis.voList.setColumnTemplate('itemName',(text,record,c)=>{
    if(record.importance==='MUST'){
      return insThis.voList.mergeColumns(()=><div><span style={{color:'red'}}>*</span>{text}</div>,'itemName')(text,record,c)
    }
    else{
      return insThis.voList.mergeColumns(()=><div>{text}</div>,'itemName')(text,record,c)
    }
  })

  const selectColumn= {
      title: '1',
      key: 'selection',
      width:50,
      align:'center',
      render: (text, record) => {
        return (
          <Checkbox value={record.uniqueCode} onChange={selectRow} checked={state.selectGroup.includes(record.uniqueCode)}/>
        )
      }
    }
    // insThis.voList.addColumn(selectColumn,1,'first')
    insThis.voList.getColumns().unshift(selectColumn)
    insThis.voList.setMergeColumns(['selection'], 'uniqueCode')
  if (!insThis.readOnlyThis) {
    insThis.voList.setColumnTemplate('name', (text, record) => {
      if (text) {
        let folder =  record.enableMultiFile==='N' ? insThis.originList.find(item=>item.uniqueCode===record.uniqueCode&&item.fileId) :insThis.originList.find(item=>item.uniqueCode===record.uniqueCode&&!item.fileId)
        let {truncatedStr,showTooltip} = truncateString(text, 60)
        //系统生成（最高优先级）
        if (record.fileSource && record.fileSource == 'SYSTEM' && !props.custShowProps) {
          return <>{showTooltip?<Tooltip title={text}><a onClick={() => eyePreviewFile(record)}>{truncatedStr}</a></Tooltip>:<a onClick={() => eyePreviewFile(record)}>{truncatedStr}</a>}<Icon type='gy-download' style={{ marginLeft: '10px' }} onClick={() => downloadItem(record)} /></>
        }
        let allowDelete = true;
        if(props.custShowProps && props.custShowProps().find(i=>i.itemCode===record.uniqueCode)){
          allowDelete = props.custShowProps().find(i=>i.itemCode===record.uniqueCode)['allowDelete'];
        } else if(props.itemCodePermission&&props.itemCodePermission().find(i=>i.itemCode===folder?.itemCode)&&props.itemCodePermission().find(i=>i.itemCode===folder?.itemCode)['allowDelete']){
          allowDelete = true;
        }else if(props.itemCodePermission&&props.itemCodePermission().find(i=>i.itemCode===folder?.itemCode)&& !props.itemCodePermission().find(i=>i.itemCode===folder?.itemCode)['allowDelete']){
          allowDelete = false;
        } else if((record.hasOwnProperty('allowDelete') && record.allowDelete.toString()==='false')||record.updatedBy&&record.updatedBy!==_this.$cache.getUser().id){
          allowDelete = false;
        }
        //不允许删除
        if (allowDelete) {
          return <>{showTooltip?<Tooltip title={text}><a onClick={() => eyePreviewFile(record)}>{truncatedStr}</a></Tooltip>:<a onClick={() => eyePreviewFile(record)}>{truncatedStr}</a>}<Icon onClick={() => deleteItem(record)} style={{ marginLeft: '10px' }} type={'gy-delete'}></Icon><Icon type='gy-download' style={{ marginLeft: '10px' }} onClick={() => downloadItem(record)} /></>
        }
        return <>{showTooltip?<Tooltip title={text}><a onClick={() => eyePreviewFile(record)}>{truncatedStr}</a></Tooltip>:<a onClick={() => eyePreviewFile(record)}>{truncatedStr}</a>}<Icon type='gy-download' style={{ marginLeft: '10px' }} onClick={() => downloadItem(record)} /></>

      } else {
        return null;
      }
    })
    const operationColumn= {
      title: '操作',
      key: 'operation',
      width: 80,
      render: (text, record) => {
        let folder =  record.enableMultiFile==='N' ? insThis.originList.find(item=>item.uniqueCode===record.uniqueCode) :insThis.originList.find(item=>item.uniqueCode===record.uniqueCode&&!item.fileId)

        let allowUpload =true;
        let itemCode = record.uniqueCode;
        if(props.custShowProps && props.custShowProps().find(i=>i.itemCode === itemCode)){
          allowUpload = props.custShowProps().find(i=>i.itemCode === itemCode)['allowUpload'];
        } else if(props.itemCodePermission&&props.itemCodePermission().find(i=>i.itemCode===folder?.itemCode)&&props.itemCodePermission().find(i=>i.itemCode===folder?.itemCode)['allowUpload']){
          allowUpload = true
        }else if(props.itemCodePermission&&props.itemCodePermission().find(i=>i.itemCode===folder?.itemCode)&&!props.itemCodePermission().find(i=>i.itemCode===folder?.itemCode)['allowUpload']){
          allowUpload = false
        }else if(record.hasOwnProperty('allowUpload')&&record.allowUpload.toString()==='false'){
          allowUpload = false;
        }
        let action = record.enableMultiFile==='N'?`/file/opr/uploadDocListItem/${record.itemId}`:`/file/opr/uploadMultiFileInSingleItem/${folder?.itemId}/${insThis.objectTypeThis}/null`
        let taskAction = record.enableMultiFile==='N'?`/file/opr/uploadFlowDocItem`:`/file/opr/uploadFlowMultiFileInSingleItem`

        if (record?.uniqueCode === 'LeaseElements'){
          action = `/file/opr/uploadLeaseElements/${record.itemId}`
          taskAction = `/file/opr/uploadFlowLeaseElements`
        }

        return (
          <div>
         <Upload style={{ display: !insThis.taskName ? 'block' : 'none' }}
            action={action}
            onChange={uploadFile}
            multiple={true}
            // showUploadList={{showRemoveIcon:false}}
            showUploadList={true}
            name={'上传'}
            classType={'link'}
            contextPath={props.contextPath}
          />
          { allowUpload?<Upload style={{ display: insThis.taskName ? 'block' : 'none' }}
            action={taskAction}
            onChange={uploadFile}
            showUploadList={true}
            // showUploadList={{showRemoveIcon:false}}
            multiple={true}
            name={'上传'}
            classType={'link'}
            contextPath={props.contextPath}
            data={{itemId:record.enableMultiFile==='N'?record.itemId:folder?.itemId,objectType:insThis.objectTypeThis,taskDefKey:insThis.taskDefKey,taskName:insThis.taskName}}
          />:''}
        </div>
        )
      }
    }
    insThis.voList.addColumn(operationColumn)
    insThis.voList.setMergeColumns(['operation'], 'uniqueCode')
  } else {
    insThis.voList.setColumnTemplate('name', (text, record) => {
      if (text) {
        return (<><a onClick={() => eyePreviewFile(record)}>{text}</a><Icon type='gy-download' style={{marginLeft:'10px'}}onClick={()=>downloadItem(record)}/></>)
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
  //过滤掉文件夹
 let fileList = insThis.voList.getData().filter(item=>item.fileId);
 insThis.originList = insThis.voList.getData();
 let uniqueCodes = fileList.map(i=>i.uniqueCode)
  insThis.voList.setData(insThis.voList.getData().filter(i=>!uniqueCodes.includes(i.uniqueCode)||i.fileId))
}

const eyePreviewFile = (record) => {
  _this.$previewDocument({fileId:record.fileId,fileName:record.name})

  // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.fileId}`, true, 'config')
  // _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', { url: fileUrl })
}

const uploadFile = (fileStatus,res,data) => {
  if (fileStatus === "done") {
    _this.$Message.success(langData.base.appframe.common.uploadSuccessful);
    setTimeout(() => {
     tableRefresh(); //增加延时刷新  
    }, 1000);
  } else if (fileStatus === "error") {
    console.log(res);
    _this.$Message.error(res.response?.message||langData.base.appframe.common.uploadFailed);
    setTimeout(() => {
     tableRefresh();   
    }, 1000);
  }
}
const batchDownload=()=>{
  let fileIds = insThis.voList.getData().filter(i=>state.selectGroup.includes(i.uniqueCode)&&i.fileId).map(i=>i.fileId)
  if(fileIds.length==0){
    _this.$Message.warn('请至少选择一条！')
    return ;
  }
  let downloadName = ''
  if (fileIds.length==1) {
    downloadItem({fileId:fileIds[0]})
  } else {
    downloadName = (props.downloadName?(typeof props.downloadName ==='function'?downloadName = props.downloadName():props.downloadName):`批量下载_${dayjs().format('YYYY-MM-DD')}`) + '.zip'
    const params = {
    fileIds,
    downloadName:downloadName
  }
  _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params,{},'default','config').then(res=>{
    _this.$Message.success('下载成功！')
  }).catch(e=>{
    _this.$Message.error(e.message||'下载失败！')
  })

  }
  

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
    let allGroup = Array.from(new Set(insThis.voList.getData().map(i=>i.uniqueCode)))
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
    _this.$Message.info('正在下载...');
    _this.$rest.download(`/file/opr/downloadFileByFileId/${row.fileId}`, 'get' ,{},{},{},'config')
}

const headerCell = (row,context)=>{
  return <th  style={{minWidth:'50px',textAlign:'center'}}><Checkbox value={'__all'} onChange={selectRow} checked={state.selectGroup.length>0&&state.selectGroup.length===Array.from(new Set(insThis.voList.getData().map(i=>i.uniqueCode))).length}/></th>
}
const tableRefresh = () => {
  insThis.voList.refresh();
}

const setRowVisible = (rows,flag)=>{
  if(flag){
    insThis.voList.showRows(rows)

  }else{
    insThis.voList.hiddenRows(rows)

  }
}
const getData = () =>{
  return insThis.voList.getData()
}
const validateRequired = () =>{
  return !insThis.voList.getData().some(i=>i.importance==='MUST'&&!i.fileId)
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
            objectGroup: insThis.objectGroupThis,
            taskDefKey:insThis.taskDefKeyThis,
            procDefKey:insThis.procDefKeyThis
          }}
          headerCell={{
            'selection':headerCell
          }}
          closeSelection={true}
          formReady={formReady}
          dataReady={dataReady}
          contextPath={props.contextPath}
          pageSize={0}
          hiddenSerial={props.hiddenSerial}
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
            objectGroup: insThis.objectGroupThis,
            taskDefKey:insThis.taskDefKeyThis,
            procDefKey:insThis.procDefKeyThis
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
defineExpose({
  refresh:tableRefresh,
  setRowVisible:setRowVisible,
  getData,
  validateRequired,
})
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
