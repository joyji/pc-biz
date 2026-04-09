<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
  
  import { Upload,DataTable } from "@amix/components";
  import CommonAddRiskDetail from "./CommonAddRiskDetail.vue";
  import {cache} from '@amix/tools'
  import {onUnmounted} from "vue";

  let _this  = getCurrentInstance().proxy;
  const props = defineProps({
     procId : {
        type: String
      }, 
     readOnly : {
        type: Boolean
      },
     param:{
       type: Object
      },
      //改变组件的值时触发事件
    getNumber : {
      type: Function
      },
    taskDefKey: {
      type: String
    },
    getSubRegionComponent:Function,
  });

  const state = reactive({
    isFlag: false,
  })
  let insThis = {}

  onUnmounted(()=>{
    Object.keys(insThis).map(key => {
      insThis[key] = null
    })
    insThis = null
  })

  const formReady = (voList) => {
    insThis.voList = voList;
    const roles = _this.$cache.getUser().roles;
    if (roles) {
      roles.forEach(function(item, index, array) {
        if (item.code === 'R0405' || item.code === 'R0406') {
          state.isFlag = true
        }
      })
    }

    insThis.voList.addButton([
      {
        name: "新增",
        type: "primary",
        onClick: add,
        disabled: props.readOnly
      },{
        name: "修改",
        type: "primary",
        onClick: update,
        disabled: props.readOnly
      }, {
        name: "删除",
        type: "primary",
        onClick: del,
        disabled: props.readOnly
      }, {
        name: "获取最新征信报告",
        type: "primary",
        // selectBind: true,
        onClick: updateReportStatus,
        disabled: props.readOnly && !state.isFlag
      }]);
 
    insThis.voList.setColumnTemplate('operator',(text, record, index) => {
        return (
          <Upload  
            action={`/file/opr/uploadFile/${record.riskReportId}/pre/null`}
            onChange={(fileStatus,file)=>uploadFile(fileStatus,file,record)}
            contextPath={'config'}
            name={"上传"}
            classType={'link'}
          />       
        ) 
    });

    if(props.readOnly) {
      insThis.voList.setColumnVisible('operator', false);
    }

    if (isCreditManager2()) {
      insThis.voList.addButton([{
        name: "批量下载",
        type: "primary",
        onClick: batchDownload
      }])

      insThis.voList.setColumnVisible('onlineReportName', true);
    } else {
      insThis.voList.setColumnVisible('onlineReportName', false);
    }

  };
  onUnmounted(()=>{

  })

  const add = (e, setArg) => {
    const data=insThis.voList.getData()
    const procId=props.procId;
    _this.$openModal(<CommonAddRiskDetail type="add" detailType="credit"/>, {
    // title: getTitle(type, child),
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const dataDetail=com.getDataInfo()
      com.validate(error => {
        if (!error) {
              insThis.voList.invoke('saveInit',{data: dataDetail,procId:procId,objectId:props.objectId, objectType:props.objectType}).then(()=>{
                modal.close();
              insThis.voList.refresh()
            }).catch(e => {
              _this.$Message.error(e.message)

            });
            }
          })
        }})
        
      };

  const update = () => {
     const procId=props.procId;
     const e=insThis.voList.getSelectedRow()
    _this.$openModal(<CommonAddRiskDetail type="mod" detailType="credit" id={e.riskReportId}
     customerType={e.customerType} customerName={e.customerName} certNo={e.certNo} isSigned={e.isSigned} customerId={e.customerId}
     projectRole={e.projectRole}  isAdd={e.isAdd}/>, {
    // title: getTitle(type, child),
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const dataDetail=com.getDataInfo()
      com.validate(error => {
        if (!error) {
            insThis.voList.invoke('saveInit',{data: dataDetail,procId:procId,objectId:props.objectId, objectType:props.objectType,type:"mod",isAdd:e.isAdd}).then(()=>{
              modal.close();
            insThis.voList.refresh()
          }).catch(e => {
              _this.$Message.error(e.message)

            });
          }
        })
      }})
    
  };

  const del = (e, setArg) => {
    const selectedRow = insThis.voList.getSelectedRows();
    if (!selectedRow) {
        _this.$Message.warn("请至少选择一条！");
         return;
      }
    _this.$Modal.confirm({
      title: '删除确认',
      content: '您确定删除吗？删除后数据不可恢复！',
      onOk: () => {
        insThis.voList.deleteRows(selectedRow).then(()=>{
          insThis.voList.refresh();
        })
       
      }
    });
  }


  // const del = (e, setArg) => {
  //   debugger;
  //   const selectedRow = insThis.voList.getSelectedRows();
  //   if (!selectedRow) {
  //       _this.$Message.warn("请至少选择一条！");
  //        return;
  //     }
  //   _this.$Modal.confirm({
  //     title: '删除确认',
  //     content: '您确定删除吗？删除后数据不可恢复！',
  //     onOk: () => {
  //       for (var i =0 ; i<selectedRow.length; i++){
  //         insThis.voList.deleteRow(selectedRow[i]).then(()=>{
  //           insThis.voList.refresh();
  //         })
  //       }
  //     }
  //   });
  // }
  
  const updateReportStatus = (e, setArg) => {
    const data = insThis.voList.getData();
    setArg && setArg.setLoading(true); 
    insThis.voList.invoke('updateReportStatus', {data: data}).then((value) => {
      setArg && setArg.setLoading(false);
      tableRefresh();
      props.getSubRegionComponent&&props.getSubRegionComponent("TaskFile")&&props.getSubRegionComponent("TaskFile").refreshDoc&&props.getSubRegionComponent("TaskFile").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("ProjCreditDocList")&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("contractSignFileList")&&props.getSubRegionComponent("contractSignFileList").refreshDoc&&props.getSubRegionComponent("contractSignFileList").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("tabPane")&&props.getSubRegionComponent("tabPane").refreshDoc&&props.getSubRegionComponent("tabPane").refreshDoc()
      props.getSubRegionComponent&&props.getSubRegionComponent("contractChangeDocList")&&props.getSubRegionComponent("contractChangeDocList").refreshDoc&&props.getSubRegionComponent("contractChangeDocList").refreshDoc()
      _this.$Message.info('获取征信报告成功')
    }).catch(e => {
      setArg && setArg.setLoading(false);
      if (e && e.message && e.message.indexOf('征信解读获取异常！') > -1) {
        _this.$Message.error(e.message)
      } else {
        _this.$Message.error('更新征信报告状态发生错误')
      }
    });
  }

  const dataReady = (voList) => {
    insThis.voList = voList;
    
    insThis.voList.setRowsReadOnly(insThis.voList.getData().filter(item=>item.isAdd===null)) 
    insThis.voList.setColumnsReadOnly(['certNo','fileName','operator','reportGetType','loadUserId','reportGetDate']);
    //报告获取日期 转换
    insThis.voList.getData().forEach(row => {
      const reportGetDate = row.reportGetDate;
      if (reportGetDate) {
        const formatDate = new Date(reportGetDate);
        const reportGetDateFormat = formatDate1(formatDate);
        row.reportGetDate = reportGetDateFormat;
      }
    });

    insThis.voList.setColumnTemplate('onlineReportName', (text, record, i) => {
      return <a onClick={() => dowmloadFile(record)}>{text}</a>;
    })

    insThis.voList.setColumnTemplate('fileName', (text, record, i) => {
      if('11'===record.reportGetType){
        return <a onClick={() => showReportFile(text, record, i)}>{text}</a>;
      }else{
        if (record&&record.fileName){
          return <><a onClick={() => eyePreviewFile(text, record, i)}>{text}</a><Icon onClick={() => deleteItem(record)} style={{ marginLeft: '10px' }} type={'gy-delete'}></Icon></>;
        } else {
          return <a onClick={() => eyePreviewFile(text, record, i)}>{text}</a>;
        }
      }
    });
    props.getNumber("creditReportListFlag")
  };


  // 业务支持结果明细权限控制
  const isCreditManager2 = () => {
    if (["ManageCreditModify1011", "ManageCreditModify1012", "ManageCreditModify1013", "ManageCreditModify1014", "ManageCreditModify1015", "ManageCreditModify1016", "ManageCreditModify1020", "ManageCreditModify1021",
      "ManageCreditModify2011", "ManageCreditModify2012", "ManageCreditModify2013", "ManageCreditModify2014", "ManageCreditModify2015", "ManageCreditModify2016", "ManageCreditModify2020", "ManageCreditModify2021",
      "ManageCreditModify3011", "ManageCreditModify3012", "ManageCreditModify3013", "ManageCreditModify3014", "ManageCreditModify3015", "ManageCreditModify3016", "ManageCreditModify3020", "ManageCreditModify3021",
      "manageCreditFlow1011", "manageCreditFlow1012", "manageCreditFlow1013", "manageCreditFlow1014", "manageCreditFlow1015", "manageCreditFlow1016", "manageCreditFlow1020", "manageCreditFlow1021",
      "manageCreditFlow2011", "manageCreditFlow2012", "manageCreditFlow2013", "manageCreditFlow2014", "manageCreditFlow2015", "manageCreditFlow2016", "manageCreditFlow2020", "manageCreditFlow2021",
      "manageCreditFlow3011", "manageCreditFlow3012", "manageCreditFlow3013", "manageCreditFlow3014", "manageCreditFlow3015", "manageCreditFlow3016", "manageCreditFlow3020", "manageCreditFlow3021",
      "PayApplyFlow_04", "PayApplyFlow_04-1", "PayApplyFlow_06", "PayApplyFlow_06-1", "PayApplyFlow_07", "PayApplyFlow_08", "PayApplyFlow_09", "PayApplyFlow_10", "PayApplyFlow_11", "PayApplyFlow_12", "PayApplyFlow_13", "PayApplyFlow_14", "PayApplyFlow_15", "PayApplyFlow_16", "PayApplyFlow_16-1", "PayApplyFlow_17",
      "manageCreditFlow1007", "manageCreditFlow2007", "ManageCreditModify1007", "ManageCreditModify2007",
      "manageCreditFlow1022", "manageCreditFlow1023", "manageCreditFlow1024","manageCreditFlow2022", "manageCreditFlow2023", "manageCreditFlow2024","manageCreditFlow3022", "manageCreditFlow3023", "manageCreditFlow3024",
      "ManageCreditModify1022", "ManageCreditModify1023", "ManageCreditModify1024","ManageCreditModify2022", "ManageCreditModify2023", "ManageCreditModify2024","ManageCreditModify3022", "ManageCreditModify3023", "ManageCreditModify3024",
      "ContractSignFlow_04","ContractSignFlow_04-1"].contains(props.taskDefKey)) {
      return true;
    }
    if (["manageCreditFlowXXXX"].contains(props.taskDefKey)) {
      const roles = cache.getUser().roles;
      if  (roles) {
        roles.forEach(function(item, index, array) {
          // R0406 信审审查
          // R0405 信审经理
          // R0403 信用审批室负责人
          // R0401 风控中心负责人
          // R0106 风控方向分管领导
          // R0602 国控租赁信审部长
          // R0601 国控租赁CRO
          if (item.code === 'R0406' || item.code === 'R0405' || item.code === 'R0403' || item.code === 'R0401' || item.code === 'R0106' || item.code === 'R0602' || item.code === 'R0601'){
            state.isStandingFlag = true
          }
        })
      }
      return state.isStandingFlag;
    }
    return false;
  }

  const dowmloadFile=(record) =>{
    if(!record.onlineReportId){
      _this.$Message.error('文档不存在！')
      return;
    }
    _this.$rest.download(`/file/opr/downloadFileByFileId/${record.onlineReportId}`, 'get' ,undefined,undefined,undefined,'config')
  }

const deleteItem = (record) => {
  insThis.voList.invoke('deleteItem', record).then((value) => {
    tableRefresh();
  }).catch(e => {
    _this.$Message.error('删除征信报告发生错误')
  });
}

const eyePreviewFile = (text, record, i) => {
    _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
  }
  const showReportFile = (text, record, i) => {
    insThis.voList.invoke('openReportFile', {data: record}).then((url) => {
      let userCode = _this.$cache.getUser().id;
      if(url){
        if (userCode) {
          url = url.replace('=userName', '=' + userCode);
        }
        _this.$flexTabs.open('文件预览', 'Cust/PreviewCreditReport/index', {
          pdfUrl: url,
          showBtn: 0
        })
      }else{
        _this.$previewDocument({fileId:record.fileId,fileName:record.fileName})
      }
      

  }).catch(e => {
    _this.$Message.info(e.message)
  })
}

  const uploadFile = (fileStatus,file,record) => {
  if (fileStatus === 'done') {
    const list=insThis.voList.getData();
    record.fileName=file?.name;
    record.fileId=file?.response?.data;
    record.fileFlag='1'
    insThis.voList.saveData([record]).then(()=>{
      insThis.voList.refresh();
    });   
     _this.$Message.info(langData.base.appframe.configuration.uploadSuccessful)
    
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    _this.$Message.info(langData.base.appframe.configuration.uploadFailed)
  }
}
const formatDate1 = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

  const tableRefresh = () => {
    insThis.voList.refresh();
  };

  const batchDownload = () => {
    const selectedRow = insThis.voList.getSelectedRows();
    if (selectedRow.length === 1){
      if (selectedRow[0]?.onlineReportId === null) {
        _this.$Message.warn('当前数据征信解读报告为空不能下载')
      } else {
        _this.$rest.download(`/file/opr/downloadFileByFileId/${selectedRow[0]?.onlineReportId}`, 'get' ,{},{},{},'config');
      }
      return;
    }
    const data = insThis.voList.getData();
    if(!data || data.length === 0){
      _this.$Message.warn('数据为空不能下载')
      return
    }
    //调用获取文件名
    insThis.voList.invoke('getAllCreditReportFileNames', {data: data ,procId:props.procId}).then((value) => {
      if(!value){
        _this.$Message.warn('征信报告为空请先获取！')
        return;
      }
      let downloadFileId = value.downloadFileId;
      if(downloadFileId){
        _this.$rest.download(`/file/opr/downloadFileByFileId/${downloadFileId}`, 'get' ,{},{},{},'config');
      }else{
        const params = {
          fileIds:value.fileIds,
          downloadName: value.downloadName,
          fileNames: value.fileNames,
        }
        _this.$rest.download(`/file/opr/downloadPacketByFileIds`, 'post' ,params, {}  ,'default','config').then(res=>{
          _this.$Message.success('下载成功！')
        }).catch(e=>{
          _this.$Message.error(e.message||'下载失败！')
        })
      }
    })
  }

  const _render = () => {
    return (
      <div>
        <DataTable
          dataFormId="riskinfo-CreditReportList"
          formReady={formReady}
          dataReady={dataReady}
          // simpleTable={true}
          params={{
            procId: props.procId,
            readOnly: props.readOnly
          }} 
          selectionType={'multiple'}
          majorKey={'riskReportId'}
          contextPath={'pre'}
        />
      </div>
    );
  };
  defineExpose({
    refresh:tableRefresh
  })
</script>
<style lang="less"></style>