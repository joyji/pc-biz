<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>

import SupplierAccessHistoryList from '../Access/SupplierAccessHistoryList.vue'
import SupplierSharedCreditStartList from '../Access/SupplierSharedCreditStartList.vue'
import SupplierCooperationInfo from '../Access/SupplierCooperationInfo.vue'
import SupplierTransactionStructureInfo from '../Access/SupplierTransactionStructureInfo.vue'
import UseCreditConditionInfo from './UseCreditConditionInfo.vue'
import SupplierCooperationProjectList from './SupplierCooperationProjectList.vue'
import AssistCooperationProjectList from './AssistCooperationProjectList.vue'
import ContractInfoList from './ContractInfoList.vue'
import EquipmentList from './EquipmentList.vue'
import SpecialEventList from './SpecialEventList.vue'

import { useAppStore } from '@/stores/app'
const store = useAppStore()


const props = defineProps(['suppAccessId','suppName','flowType','param'])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
const sharedListRef=ref();
const coopInfoRef=ref();
const ctructInfoRef=ref();
const state = reactive({
  showSharedCreditSupplierList:false,
  applyReady:false,
})

_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  state.applyReady = true;
  _this.voinfo.setItemNotes('suppAccessNo', () => {
    return <Button onClick={() => viewHistoryAccess()} type='thirdly'>查看历史准入</Button>;
  }, true);
  isCreditShareChangeEvent(_this.voinfo.getValue('isCreditShare'))
  _this.voinfo.setItemTemplate('suppName', () => {
    const suppName = _this.voinfo.getValue('suppName');
    const suppNo = _this.voinfo.getValue('suppNo');
    const suppId = _this.voinfo.getValue('suppId');
    const enterpriseId = _this.voinfo.getValue('enterpriseId');
    return (
        <a
            onClick={() =>
                _this.$flexTabs.open(suppName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
                  custId: suppNo,
                  id : suppId,
                  relationId:enterpriseId,
                  custName:suppName,
                  readOnly : true
                })
            }
        >
          {suppName}
        </a>
    );
  });
}

const dataReady = () =>{
  //判断是否是黑名单客户
  // judgeBlackListType();
}

const judgeBlackListType = () => {
  const suppId = _this.voinfo.getValue('suppId');
  const suppName = _this.voinfo.getValue('suppName');
  _this.voinfo.invoke('judgeBlackListType', {suppId,suppName}).then((value) => {
    if (value !== 'Non') {
      const nameListTypeDesc = _this.voinfo.getDictItem('nameListType',value).name;
      _this.voinfo.setItemBottomTip('suppName',`【${suppName}】客户为`+nameListTypeDesc+`客户，请关注！`)
      props.addTips&&props.addTips(`【${suppName}】客户为`+nameListTypeDesc+`客户，请关注！`)
    }
  });
}

const isCreditShareChangeEvent = (value) =>{
  if(!value||value==="N"){
    state.showSharedCreditSupplierList = false;
  }else{
    state.showSharedCreditSupplierList = true;
  }
}

const viewHistoryAccess = () => {
  const suppId = _this.voinfo.getValue('suppId');
  _this.modal = _this.$openModal(<SupplierAccessHistoryList suppId = {suppId} preId = {props.param.__id} closeModal={()=>_this.modal.close()}/>, {
    defaultButton: true,
    title: '查看历史准入',
    onOk: (modal, component, btn) => {
      modal.close();
    }
  })
}


const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}

const refresh = () => {
  _this.voinfo.refresh()
}

const render = () => {
  return (
      <div>
      <div style={{height:'12px',background:'rgb(244, 245, 249)'}}></div>

        <DetailInfo
            dataFormId="supplier-SupplierAccessApply"
            params={{suppAccessId: props.suppAccessId}}
            formReady={formReady}
            contextPath={'cust'}
            dataReady={dataReady}
            labelWidth={'200px'}
            saveMessageEnable={false}
            reading={true}
        />
        <SupplierTransactionStructureInfo  ref={ctructInfoRef} suppAccessId = {props.suppAccessId} readOnly={true}/>
        <UseCreditConditionInfo  ref={ctructInfoRef} suppAccessId = {props.suppAccessId} suppName = {props.suppName} readOnly={true}/>
        {state.showSharedCreditSupplierList&&<SupplierSharedCreditStartList ref={sharedListRef} suppAccessId = {props.suppAccessId} readOnly={true} refresh={refresh}/>}
        <SupplierCooperationInfo ref={coopInfoRef} suppAccessId = {props.suppAccessId} readOnly={true}/>
        <SupplierCooperationProjectList suppAccessId = {props.suppAccessId} readOnly={true}/>
        <AssistCooperationProjectList suppAccessId = {props.suppAccessId} readOnly={true}/>
        <ContractInfoList suppAccessId = {props.suppAccessId} readOnly={true}/>
        <EquipmentList suppAccessId = {props.suppAccessId} readOnly={true}/>
        {state.applyReady&&<SpecialEventList ref={sharedListRef}  suppId={_this.voinfo.getValue('suppId')} refresh={refresh}/>}
      </div>
  )
}

defineExpose({
  refresh
})
</script>
<style lang="less">

</style>
