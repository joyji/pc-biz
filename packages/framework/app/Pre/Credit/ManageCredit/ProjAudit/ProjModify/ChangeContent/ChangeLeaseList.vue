<template>
  <component :is='_renderLeaseInfo'></component>
</template>

<script lang="jsx" setup>

import { DetailInfo } from '@amix/components';

const props = defineProps(["param","reading","leaseListReady","compareListId",'compareInfoId','compareL','compareR','showDiff','setChangeLeaseListReady'])
let _this  = getCurrentInstance().proxy
_this.projManageId  = props.param.projManageId 
_this.relationType  = props.param.relationType 
_this.relationId  = props.param.relationId 
_this.bizType = props.param.bizType 
_this.bizDirectionBig = props.param.bizDirectionBig

_this.supCustId = props.param.supCustId
_this.supplierRating = props.param.supplierRating
_this.supCustName = props.param.supCustName

const state = reactive({
    readOnly:props.reading,
    showSupply:false,
    bizType:null,
    isDirect:null,
    bizDirectionBig:null,
    colShowHide:null,
    showInfo:null
})
state.bizType = _this.bizType
state.bizDirectionBig = _this.bizDirectionBig

const refreshComm = () => {
  state.showSupply = (state.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
  state.isDirect = (state.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(state.bizType)
  state.showInfo = (state.bizType)&&['BACK_LEASE_MOV','BACK_LEASE_IMMOV'].includes(state.bizType)
}

const dataReady = (voList) => {
  _this.voList = voList
  refreshComm();
  columnShow();
  props.setChangeLeaseListReady&&props.setChangeLeaseListReady()
}
const formReady = (voList) => {
  _this.voList = voList
  if(!state.readOnly){
    _this.voList.addButton([
      {
      name: '新增',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      needReady:true,
      onClick: addLease
    },
    {
      name: '修改',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyLease
    },
    {
      name: '删除',
      type: 'danger',
      selectBindTip:'至少选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteLease
    }
    ,
    {
      name: '复制',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: copyLease
    },
    {
      name: '导出Excel',
      onClick: exportExl
    },
    {
      name: '导入Excel',
      // onClick: addManCredit
    }

    ])
  }
 
}

const exportExl = ()=>{
  _this.voList.exportExcel(true, '赁物信息.xlsx');
}

const copyLease = ()=>{
  const selectedRows = _this.voList.getSelectedRows()
  _this.voList.invoke('copyLease',{dataList:selectedRows}).then(()=>{
        _this.voList.refresh();
        _this.$Message.success(langData.base.app.project.saveSuccess);
  });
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

  if(showSupply){
    columenShowHide.forEach(x=>_this.voList.setColumnVisible(x.c,(x.s)));
  }else{
    columenShowHide.forEach(x=>_this.voList.setColumnVisible(x.c,(!x.s)));
  }
  _this.voList.setColumnVisible('model',true)
  // 租赁物信息中的交付时间填写方式、日期节点、交付方式、时间节点   修改时显示，只读时隐藏
  _this.voList.setColumnVisible("dateNode", false);
  _this.voList.setColumnVisible("timeNode", false);
  _this.voList.setColumnVisible("deliveryTimeWay", false);
  _this.voList.setColumnVisible("deliveryWay", false);

  showDeviceReg();
  state.colShowHide = columenShowHide;
}

const showDeviceReg=()=>{
//deviceRegistrationNo isObtainAuthorization 仅【业务方向大类为医疗普惠】且【业务类型为直租/形回】展示；
let bizBig = (state.bizDirectionBig =='01')
  if(state.showSupply&&bizBig){
    _this.voList.setColumnVisible('deviceRegistrationNo',true);
    _this.voList.setColumnVisible('isObtainAuthorization',true);
  }else{
    _this.voList.setColumnVisible('deviceRegistrationNo',false);
    _this.voList.setColumnVisible('isObtainAuthorization',false);
  }
}



const pushBizDirectionBig = (value) =>{
  state.bizDirectionBig = value
  if(_this.voList){
    showDeviceReg();
  }
}
const pushBizType = (value) =>{
  state.bizType = value
  if(_this.voList){
    refreshComm();
  }
}

const addLease = () => {
  _this.$openModal(<LeaseSingle 
      param={{leaseId:null,
      projManageId:_this.projManageId,
      relationType:_this.relationType,
      relationId:_this.relationId,
      bizType:state.bizType,
      bizDirectionBig:state.bizDirectionBig,
      colShowHide:state.colShowHide,
      supCustId:_this.supCustId,
      supplierRating:_this.supplierRating,
      supCustName:_this.supCustName,
        }} />, {
    title:"新增租赁物",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveLeaseInfo((errors, values) => {
        
        if(!errors){
          
          modal.close();
        }
        refresh();
      })
    },
    refresh: refresh
  })


}
const modifyLease = () => {
  const row = _this.voList.getSelectedRow();
}
const deleteLease = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确定要删除租赁物吗?',
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}


const refresh = () => {
  _this.voList.refresh()
  if(_this.voInfo){
    _this.voInfo.refresh()
  }
}

const saveLeaseInfo = (cb) => {
}
const getSave = () => {
  let result = [];
  if(state.showInfo){
    result.push(new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveWithoutValidate()]).then(r=>{
      _this.voInfo.refresh({},null,false);
      resovle()
    }).catch(e=>{
      _this.voInfo.refresh({},null,false);
      reject(e)
    })
  }));
  }
  
  return result;
}

const beforeSubmit = () => {
  let result = [];
  if(state.showInfo){
    result.push(new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveData()]).then(r=>{
      _this.voInfo.refresh({},null,false);
      resovle()
    }).catch(e=>{
      _this.voInfo.refresh({},null,false);
      reject(e)
    })
  }));
  }
  
  return result;
}

const choseOne = (rows) => {
  return rows.length != 1;
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const infoFormReady = (voInfo) => {

}

const infoDataReady = (voInfo) => {
  _this.voInfo = voInfo
  
}



const _renderLeaseInfo = () => {
  console.log(props);
  return (
    <>
      {state.showInfo&&
        
       <DetailInfo 
        dataFormId="credit-CopyCanModifyLease"
          formReady={infoFormReady}
          dataReady={infoDataReady}
          saveMessageEnable={false}
          params={{
            projManageId:props.param.projManageId,
            }}
          reading={state.readOnly}
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareInfoId}
          showDiff={props.showDiff}
          contextPath={'pre'}
      />}
      <DataTable
          dataFormId="credit-CopyLeaseList"
          formReady={formReady}
          dataReady={dataReady}
          closeSelection={true}
          params={{
              relationType:props.param.relationType,
              relationId:props.param.relationId}}
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareListId}
          showDiff={props.showDiff} 
          contextPath={'pre'}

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
