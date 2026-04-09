<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo } from '@amix/components';
import { truncateString } from '@/utils/functions';
import {openCustDetailPage} from "@/hooks/useAfterApiHook";
import {onUnmounted} from "vue";
import {utils} from '@amix/tools';

const {formatDate} = utils;

let _this  = getCurrentInstance().proxy
 let insThis = {};
 const styleObj={display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',width:'200px'};

const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.addButton([
  {
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    name: '新增',
    permissionCode: "B83",
    onClick: () => openCreditInquirerAddInfo()
  },{
    type: 'primary',
    name: '修改',
    permissionCode: "B84",
    onClick: () => openCreditInquirerUpdateInfo()
  },{
    type: 'primary',
    name: '删除',
    permissionCode: "B85",
    onClick: () => deleteSelectedRows()
  },{
    name: '查看详情',
    permissionCode: "B86",
    onClick: () => showDetail()
  },{
      name: '导出',
      permissionCode: 'B811',
      icon: 'Icon-Btn-Download-4',
      onClick: () => exportExcel(),
    },
]);

  const exportExcel = () => {
    insThis.voList.exportExcel(true, '征信查询' + '_' + formatDate(new Date(), 'yyyy-MM-dd') + '.xlsx');
  };

  insThis.voList.setColumnWidth(['creditReportName','custName','creditAuthorizationName','approver'],'200px');
  insThis.voList.setColumnTemplate('creditReportName', (text, record, i,e) => {
   let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return <a style={style} onClick={() => showReportFile(record)} >{text}</a>;
  });
  insThis.voList.setColumnTemplate('custName', (text, record, i,e) => {
     let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return <a style={style} onClick={() => toDetail(record)}>{text}</a>;
  })
  insThis.voList.setColumnTemplate('creditAuthorizationName', (text, record, i,e) => {
     let style=e && e.width ?{width:e.width}:{};
    style={...styleObj,...style};
    return (<a style={style} onClick={() => fileNameOpen(text, record, i)}>{text}</a>)
  })

  
  insThis.voList.setColumnTemplate('approver', (value, record, i) => {
    if(!value){
      return null;
    }
    let {truncatedStr,showTooltip} = truncateString(value, 12)
    if (showTooltip) {
      return <Tooltip title={value}>{truncatedStr}</Tooltip>
    }
    return value;
  })
  insThis.voList.setColFixed(['custCode','custName'],'left')

 };
 

const dataReady = (voList) => {
  
};
const showReportFile = (record) => {
  insThis.voList.invoke('openReportFile', {data: record}).then((url) => {
    if(url){
      let userCode = _this.$cache.getUser().id;
      if (userCode) {
        url = url.replace('=userName', '=' + userCode);
      }
       _this.$flexTabs.open('文件预览','Cust/PreviewCreditReport/index',{
      pdfUrl:url,     
      showBtn:0
      })
    }else{
      _this.$previewDocument({fileId:record.creditReportFileId,fileName:record.creditReportName});
    }
  }).catch(e => {
    _this.$Message.error(e.message)
  })
}
const toDetail = (record)=> {
  openCustDetailPage(_this, record.custId, true);
}
const fileNameOpen =(text, record, i) =>{
  _this.$previewDocument({fileId:record.creditAuthorizationUrl,fileName:record.creditAuthorizationName})
  
  // const oldFileUrl = _this.$rest.getRequestURL(`/file/opr/showFile/${record.creditAuthorizationUrl}`,{},'config');
  // _this.$flexTabs.open(`${langData.base.appframe.common.online}-${record.creditAuthorizationUrl}`, `ShowCase/Office/PDFViewerCase`, {
  //   url: oldFileUrl
  // });
}
const openCreditInquirerAddInfo= () =>{
  _this.$openModal(<DetailInfo
      dataFormId="cust-query_scenario"
      formReady={(voinfo) => insThis.voinfo = voinfo}
      contextPath={'cust'}
  />, {
    title: '请选择查询场景',
    width: '20%',
    height: '20%',
    defaultButton: true,
    onOk: (modal, compnent, btn) => {
      const queryScenario = insThis.voinfo.getValue('queryScenario');
      if (!queryScenario) {
        _this.$Message.warning("注意，查询场景必输！");
        return;
      }
      if (queryScenario === 'pre') {
        _this.$openLoading("",10000);
        //保存之后直接发起流程
        insThis.voList.invoke('saveAndSubmit').then((data) => {
          //如果存在一条无客户名称的数据 直接跳转到该页面
          if (data.flag) {
            _this.$flexTabs.open("人行征信流程申请", 'Cust/Credit/CreditInquirer/CreditInquireProcessor', {
              record: data,
              creditContractId:null
            });
            insThis.voList.refresh();
            _this.$closeLoading();
          }else{
            _this.$flexTabs.open("人行征信流程申请", 'Cust/Credit/CreditInquirer/CreditInquireProcessor', {
              record: {...data}
            });
            insThis.voList.refresh();
            _this.$closeLoading();
          }
        })
        modal.close();
      } else {
        _this.$openLoading("",10000);
        //保存之后直接发起流程
        insThis.voList.invoke('saveAndSubmitForAfter').then((data) => {
          //如果存在一条无客户名称的数据 直接跳转到该页面
          if (data.flag) {
            _this.$flexTabs.open("人行征信流程申请", 'Cust/Credit/AfterCreditInquire/AfterCreditInquireProcessor', {
              record: data,
            });
            insThis.voList.refresh();
            _this.$closeLoading();
          }else{
            _this.$flexTabs.open("人行征信流程申请", 'Cust/Credit/AfterCreditInquire/AfterCreditInquireProcessor', {
              record: {...data}
            });
            insThis.voList.refresh();
            _this.$closeLoading();
          }
        })
        modal.close();
      }
    }
  })
}

const openCreditInquirerUpdateInfo=()=>{
  const selectedRow = insThis.voList.getSelectedRow();
  if(!selectedRow || selectedRow.length > 1 ){
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  insThis.voList.invoke('checkInquirerUpdate', {inquirerData: selectedRow}).then(() => {
    let objectType = selectedRow.objectType;
    if (objectType !== 'AfterCreditInquire') {
      _this.$flexTabs.open("人行征信流程申请", 'Cust/Credit/CreditInquirer/CreditInquireProcessor', {
        record: selectedRow,
        creditContractId:selectedRow.creditContractId
      });
    } else {
      _this.$flexTabs.open("人行征信流程申请", 'Cust/Credit/AfterCreditInquire/AfterCreditInquireProcessor', {
        record: selectedRow
      });
    }
  }).catch(e=>{
        _this.$Message.error(e.message)
  })
}
const showDetail=()=>{
  const selectedRow = insThis.voList.getSelectedRow();
  if(!selectedRow){
    _this.$Message.warn("请选择一条数据！");
    return;
  }
    //如果审批完成 直接调todo页面的流程打开
    const record = {
        ...selectedRow,
        objectKey: selectedRow.objectType,
        objectNo: selectedRow.taskId,
      };
      _this.$flexTabs.open(`人行征信查询流程`, "Common/Workflow/TaskProcess/HistTaskPage", {
        record,
        creditInquirerApplyId:selectedRow.creditInquirerApplyId,
        preId: _this.$param().__id,
        readOnly:true,
      });
 }
 
const deleteSelectedRows = () => {
  const selectedRow = insThis.voList.getSelectedRow();
  if(!selectedRow){
    _this.$Message.warn("请选择一条数据！");
    return;
  }
   const rows = insThis.voList.getSelectedRows();
  if (rows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  insThis.voList.invoke('checkInquirerDelete', {inquirerData: selectedRow}).then(() => {
    _this.$Modal.confirm({
      title: '删除确认',
      content: '您确定删除吗？删除后数据不可恢复！',
      onOk: () => {
        insThis.voList.deleteRow(selectedRow);
        insThis.voList.refresh();
      }
    });
}).catch(e=>{
        _this.$Message.error(e.message)
 })
}

const render = () => {
  return (
    <div>
      <DataTable
          dataFormId="customer-CreditInquirerList"
          formReady={formReady}
          dataReady={dataReady}
          autoScroll={true}
          pageSize={20}
          contextPath={'cust'}
      />
    </div>
     
  )
}

onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

</script>

<style lang="less">

</style>
