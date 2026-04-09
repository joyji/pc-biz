<template>
  <component :is='_renderLeaseInfo'></component>
</template>

<script lang="jsx" setup>

import LeaseSingle from './LeaseSingle.vue'
import LeaseCopyCount from './LeaseCopyCount.vue'
import {DetailInfo, Upload} from '@amix/components';
import * as rest from "@amix/components/src/rest";
import * as assistTool from "@amix/components/src/datatable/assistTool";
import {cache} from '@amix/tools';

const menu = JSON.parse(cache.getItem('menu'))
const props = defineProps(["param","reading","leaseListReady","changeVatInvoiceCopyAmt"])
let _this  = getCurrentInstance().proxy
let insThis = {}
insThis.projManageId  = props.param.projManageId 
insThis.relationType  = props.param.relationType 
insThis.relationId  = props.param.relationId 
insThis.bizType = props.param.bizType 
insThis.bizDirectionBig = props.param.bizDirectionBig

insThis.supCustId = props.param.supCustId
insThis.supplierRating = props.param.supplierRating
insThis.supCustName = props.param.supCustName;
insThis.workflowProc = props.param.workflowTask?.workflowProc;

const state = reactive({
    readOnly:props.reading,
    showSupply:false,
    bizType:null,
    isDirect:false,
    bizDirectionBig:null,
    colShowHide:null,
    showInfo:false
})
state.bizType = insThis.bizType
state.bizDirectionBig = insThis.bizDirectionBig
onUnmounted(()=>{

})
const refreshComm = () => {
  state.showSupply = (state.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
  state.isDirect = (state.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(state.bizType)
  state.showInfo = (state.bizType)&&['BACK_LEASE_MOV','BACK_LEASE_IMMOV'].includes(state.bizType)
}

const dataReady = (voList) => {
  insThis.voList = voList
  refreshComm();
  columnShow();

  if (!state.showInfo) {
    insThis.voList.setColumnVisible('equipCondition', false);
  }

  props.leaseListReady(voList)
  //todo 固定列总计有问题
  // insThis.voList.setColFixed(["equipmentCode","equipmentName","equipmentShortName","equipType"], 'left');

}
const formReady = (voList) => {
  insThis.voList = voList;

  if(!state.readOnly){
    insThis.voList.addButton([
      {
      name: '新增',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      needReady:true,
      onClick: addLease
    }, {
      name: '修改',
      type: 'primary',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyLease
    }, {
      name: '删除',
      type: 'primary',
      selectBindTip:'至少选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteLease
    }, {
      name: '复制',
      type: 'primary',
      onClick: copyLease
    }, {
        name: '下载导入模板',
        onClick: downTemplateData
      }])
    insThis.voList.addTemplate([
      <Upload
          name='导入Excel'
          action={`/projLease/importProjLeaseExcel/${state.bizDirectionBig}/${state.bizType}/${props.param.relationId}/${props.param.relationType}/${insThis.workflowProc?.procId}`}
          onChange={Callback}
      />
    ])
    insThis.voList.addButton([{
      name: '导出Excel',
      onClick: exportExl
    }])
  } else {
    const roles = _this.$cache.getUser().roles;
    const arr = ["R0403","R0405","R0406"]
    let arr1 = [];
    roles.forEach(role => { arr1.push(role.code); })
    if (intersection(arr1,arr)){
      insThis.voList.addButton([{
        name: '导出Excel',
        onClick: exportExl
      }])
    }
  }

  insThis.voList.setColumnTemplate("equipmentCode", (text, record, i) => {
    return (
        <a
            onClick={() =>{
              rest.get('/equip/findEquipByCode',{equipCode:record?.equipmentCode},undefined,'prod')
                  .then((res) => {
                    _this.$flexTabs.open("设备详情", "Prod/Library/Equip/EquipInfo", {
                      equipId: res.data.equipId,
                      operationType: 'detail',
                      readOnly: true,
                    })
                  })
              }
            }
        >
          {text}
        </a>
    );
  });
  insThis.voList.setColumnTemplate("brandRating", (text, record, i) => {
    return (
        <a
            onClick={() =>{
              if(hasMenu(menu,'F10-01-01')){
                rest.get('/brand/getBrandInfoByCode',{brandCode:record?.brandId},undefined,'prod')
                  .then((res) => {
                    _this.$flexTabs.open("品牌详情", "Prod/Library/Brand/BrandDetail", {
                      brandId: res.data.brandId,
                      operationType: 'detail',
                      readOnly: true,
                    })
                  })
              }else{
                _this.$Message.error("您暂无查看权限！");
              }
            }
          }
        >
          {text}
        </a>
    );
  });
}

const hasMenu = (menuList , targetId) =>{
  if(!menuList || menuList.length === 0) return false;
  for(const menu of menuList){
    const queue = [...menuList];
    while(queue.length>0){
      const current = queue.shift();

      if(current.id === targetId)  return true;

      if(current.children && current.children.length>0){
        queue.push(...current.children);
      }
    }
    return false;
  }
  return true;
}

const intersection = (arr1, arr2) =>{
  const result = [];
  for (let i = 0; i < arr1.length; i++) {
    if (arr2.includes(arr1[i])) {
      result.push(arr1[i]);
    }
  }
  return result.length>0;
}

const Callback = (status, ret) => {
  if (status === 'done') {
    _this.$closeLoading();
    if (ret.response.data !== '') {
      _this.$Modal.warning({
        title:'导入失败',
        content:ret.response.data,
        onOk:()=>{}
      })
    } else {
      _this.$Message.success(`${langData.base.appframe.showCase.importRecordSuccessful}`)
      insThis.voList.refresh()
      props?.changeVatInvoiceCopyAmt && props.changeVatInvoiceCopyAmt()
    }
  }
  if (status === 'error') {
    const a = ret.error.$Message;
    _this.$closeLoading();
    _this.$Message.error(ret.error.message)
    insThis.voList.refresh()
  }
  if(status==='uploading'){
    _this.$openLoading('导入中...')
  }
}

const downTemplateData = () => {
  _this.$rest.download(`/projLease/downloadTemplate`, 'get',
      {bizType: state.bizType}, undefined, 'default', 'pre').then(res => {
    _this.$closeLoading()
  })
}

const exportExl = ()=>{
  let params = {
    relationType:props.param.relationType,
    relationId:props.param.relationId,
  }
  if (!state.showSupply) {
    _this.$rest.download(`${'/dataform/excel/data/list'}/${'credit-LeaseList_HZ'}/${assistTool.serializeParam(params || '1=1')}/1=1/0-0`, 'post', {filename:'租赁物信息.xlsx',type: 'EASY'},undefined,undefined,'pre')
  } else {
    _this.$rest.download(`${'/dataform/excel/data/list'}/${'credit-LeaseList_ZZ'}/${assistTool.serializeParam(params || '1=1')}/1=1/0-0`, 'post', {filename:'租赁物信息.xlsx',type: 'EASY'},undefined,undefined,'pre')
  }
}

const copyLease = ()=>{
  if (insThis.voList.getSelectedRows()>=10 || insThis.voList.getSelectedRows()==0) {
    _this.$Message.warn("请选择10条以内！")
    return
  }

  _this.$openModal(<LeaseCopyCount/>, {
    title:"复制",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      if (component.getData().count>=10 || component.getData().count==0) {
        _this.$Message.warn("请填写10以内！")
        return
      }
      const selectedRows = insThis.voList.getSelectedRows()
      insThis.voList.invoke('copyLease',{dataList:selectedRows,"count":component.getData().count}).then(()=>{
        modal.close();
        insThis.voList.refresh();
        _this.$Message.success(langData.base.app.project.saveSuccess);
        props?.changeVatInvoiceCopyAmt && props.changeVatInvoiceCopyAmt()
      });
    }
  })
}

//设置列是否展示
const columnShow =()=>{
 
  //setColumnVisible
  let showSupply = state.showSupply;
  
  let columenShowHide = [];
  // columenShowHide.push({"c":"specificationModel","s":true});
  // columenShowHide.push({"c":"model","s":false});
  // columenShowHide.push({"c":"unit","s":false});
  columenShowHide.push({"c":"unitPrice","s":true});
  columenShowHide.push({"c":"totalPrice","s":true});
  columenShowHide.push({"c":"buyUnitPrice","s":false});
  columenShowHide.push({"c":"buyTotalPrice","s":false});
  columenShowHide.push({"c":"equipmentSource","s":true});
  columenShowHide.push({"c":"tradeType","s":true});
  columenShowHide.push({"c":"isExceedPriceLimit","s":true});
  columenShowHide.push({"c":"supplierName","s":true});
  columenShowHide.push({"c":"isFirstCooperation","s":true});
  columenShowHide.push({"c":"dateNodedeliveryTimeWay","s":true});
  columenShowHide.push({"c":"dateNode","s":true});
  columenShowHide.push({"c":"timeNode","s":true});
  columenShowHide.push({"c":"deliveryTime","s":true});
  columenShowHide.push({"c":"warrantyPeriod","s":true});
  columenShowHide.push({"c":"supplierGrade","s":true});
  columenShowHide.push({"c":"isProvideLongService","s":true});
  columenShowHide.push({"c":"isProvideLockService","s":true});
  columenShowHide.push({"c":"equipSeller","s":false});
  columenShowHide.push({"c":"invoiceNo","s":false});
  columenShowHide.push({"c":"buyTime","s":false});
  columenShowHide.push({"c":"equipmentDeliveryAddress","s":true});
  columenShowHide.push({"c":"discountedUnitPrice","s":false});
  columenShowHide.push({"c":"discountedTotlePrice","s":false});
  columenShowHide.push({"c":"discountFactor","s":false});
  columenShowHide.push({"c":"producerName","s":true});
  columenShowHide.push({"c":"deliveryTimeWay","s":true});
  columenShowHide.push({"c":"deliveryWay","s":true});
  columenShowHide.push({"c":"serialNumber","s":false});

  if(showSupply){
    columenShowHide.forEach(x=>insThis.voList.setColumnVisible(x.c,(x.s)));
  }else{
    columenShowHide.forEach(x=>insThis.voList.setColumnVisible(x.c,(!x.s)));
  }
  insThis.voList.setColumnVisible('model',true)
  // 租赁物信息中的交付时间填写方式、日期节点、交付方式、时间节点   修改时显示，只读时隐藏
  insThis.voList.setColumnVisible("dateNode", false);
  insThis.voList.setColumnVisible("timeNode", false);
  insThis.voList.setColumnVisible("deliveryTimeWay", false);
  insThis.voList.setColumnVisible("deliveryWay", false);

  showDeviceReg();
  state.colShowHide = columenShowHide;
}

const showDeviceReg=()=>{
//deviceRegistrationNo isObtainAuthorization 仅【业务方向大类为医疗普惠】且【业务类型为直租/形回】展示；
let bizBig = (state.bizDirectionBig =='01')
  if(state.showSupply&&bizBig){
    insThis.voList.setColumnVisible('deviceRegistrationNo',true);
    insThis.voList.setColumnVisible('isObtainAuthorization',true);
  }else{
    insThis.voList.setColumnVisible('deviceRegistrationNo',false);
    insThis.voList.setColumnVisible('isObtainAuthorization',false);
  }
}



const pushBizDirectionBig = (value) =>{
  state.bizDirectionBig = value
  if(insThis.voList){
    showDeviceReg();
  }
}
const pushBizType = (value) =>{
  state.bizType = value
  if(insThis.voList){
    refreshComm();
  }
}

const addLease = () => {
  _this.$openModal(<LeaseSingle 
      param={{leaseId:null,
        projManageId:insThis.projManageId,
        relationType:insThis.relationType,
        relationId:insThis.relationId,
        bizType:state.bizType,
        bizDirectionBig:state.bizDirectionBig,
        colShowHide:state.colShowHide,
        supCustId:insThis.supCustId,
        supplierRating:insThis.supplierRating,
        supCustName:insThis.supCustName,
        lesseeId: props.param.lesseeId,
        procCreatedTime: insThis.workflowProc?.createdTime,
        }} />, {
    title:"新增租赁物",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      if (component.checkBeforeSave()) {
        component.saveLeaseInfo((errors, values) => {
          if(!errors){
            modal.close();
            props?.changeVatInvoiceCopyAmt && props.changeVatInvoiceCopyAmt()
          }
          refresh();
        })
      }
    },
    refresh: refresh
  })


}
const modifyLease = () => {
  const row = insThis.voList.getSelectedRow();
  _this.$openModal(<LeaseSingle param={{
    leaseId:row.id,
    projManageId:insThis.projManageId,
    relationType:insThis.relationType,
    relationId:insThis.relationId,
    bizType:state.bizType,
    bizDirectionBig:state.bizDirectionBig,
    supplierRating:insThis.supplierRating,
    colShowHide:state.colShowHide,
    procCreatedTime: insThis.workflowProc?.createdTime,
      }} />, {
    title:"修改租赁物",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      if(component.checkBeforeSave()){
        component.saveLeaseInfo((errors, values) => {
          if(!errors){
            modal.close();
            props?.changeVatInvoiceCopyAmt && props.changeVatInvoiceCopyAmt()
          }
          refresh();
        })
      }
    },
    refresh: refresh
  })
}
const deleteLease = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确定要删除租赁物吗?',
    onOk: () => {
      insThis.voList.deleteRows(selectedRows).then(()=>{
        props?.changeVatInvoiceCopyAmt && props.changeVatInvoiceCopyAmt()
      })
    },
    onCancel() {

    }
  })
}


const refresh = () => {
  insThis.voList.refresh()
  if(insThis.voInfo){
    insThis.voInfo.refresh()
  }
}

const saveLeaseInfo = (cb) => {
}
const getSave = () => {
  let result = [];
  if(state.showInfo){
    result.push(new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r=>{
      insThis.voInfo.refresh({},null,false);
      resovle()
    }).catch(e=>{
      insThis.voInfo.refresh({},null,false);
      reject(e)
    })
  }));
  }
  
  return result;
}

const beforeSubmit = () => {
  if(state.showInfo){
    return new Promise((resovle,reject)=>{
      Promise.all([insThis.voInfo.saveData()]).then(r=>{
        insThis.voInfo.refresh({},null,false);
        resovle()
      }).catch(e=>{
        insThis.voInfo.refresh({},null,false);
        reject(e)
      })
    })
  }
  
  return new Promise((resovle,reject)=>{resovle()});
}

const choseOne = (rows) => {
  return rows.length != 1;
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const infoFormReady = (voInfo) => {
  insThis.voInfo = voInfo
  insThis.voInfo.setItemText('canModifyLease',()=>{
    return (<div style={{color:'red',position:"absolute",left:'320px',top:'14px'}}>若合同阶段是否可修改租赁物为“是”，则合同出具时，可增删改全量租赁物信息；若为“否”，则合同出具时仅可有限调整租赁物信息。</div>)
  })
  insThis.voInfo.setItemOnChange('canModifyLease',(value)=>{
    insThis.voInfo.saveWithoutValidate().then(()=>{
      insThis.voInfo.refresh({},null,false);
    });
    
  })
}

const infoDataReady = (voInfo) => {
  insThis.voInfo = voInfo
}



const _renderLeaseInfo = () => {
  return (
    <>
      {state.showInfo&&
     <DetailInfo
        dataFormId="credit-CanModifyLease"
          formReady={infoFormReady}
          dataReady={infoDataReady}
          saveMessageEnable={false}
          contextPath = {'pre'}
          params={{
            projManageId:props.param.projManageId,
            taskDefKey:props.param?.workflowTask?.taskDefKey
            }}
          reading={(props.param.workflowTask?.taskDefKey==='manageCreditFlow1011'&&!props.param.workflowTask?.finishTime
              && (props.param.workflowTask?.assignee === _this.$cache.getUser().id || props.param.workflowTask?.owner === _this.$cache.getUser().id ))?false:state.readOnly}
      />}
      <DataTable
          dataFormId="credit-LeaseList"
          formReady={formReady}
          dataReady={dataReady}
          selectionType="multiple"
          contextPath = {'pre'}
          enableTotal
          params={{
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              taskDefKey:props.param?.workflowTask?.taskDefKey}}
           
      />
      </>
  )
}

defineExpose({
  // 暴露方法供父组件调用
  saveLeaseInfo,
  refresh,
  pushBizDirectionBig,
  pushBizType,
  getSave,
  beforeSubmit
})
</script>
<style lang='less'>

</style>
