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
import SupplierCooperationInfo from '../Access/SupplierCooperationInfo.vue'
import SupplierSharedCreditList from './SupplierSharedCreditList.vue'

import SealApplicationList from './SealApplicationList.vue'
import ContactPersonList from './ContactPersonList.vue'
import { useAppStore } from '@/stores/app'
import SignInfo from "./SignInfo.vue";
import GenerateContractModule from "./GenerateContractModule.vue";
import SuppMaterialList from '../Access/SuppMaterialList.vue'
const store = useAppStore()


const props = defineProps(['param','readOnly','getSubRegionComponent'])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
const coopInfoRef=ref();
const signInfoRef=ref();
const contractModuleRef=ref();
const sealListRef=ref();
const state = reactive({
  showSealList:false,
  signInfoApproveReady:false,
  showSharedCreditSupplierList:false,
  hfButtonFlag:true
})



_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemNotes('suppAccessNo', () => {
    return <Button onClick={() => viewHistoryAccess()} type='thirdly'>查看历史准入</Button>;
  }, true);

  if (!props.param?.record?.hfButtonFlag&&(!props.param?.workflowTask?.finishTime)){
    state.hfButtonFlag = false;
    _this.voinfo.setItemNotes('supplierRating', () => {
    return <Button onClick={() => hfQuery()} type='thirdly'>法诉查询</Button>;
    }, true);
  }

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
  if (!_this.roReadOnly){
    judgeBlackListType();
  }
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

const isNeedPrintChangeEvent = (value) =>{
  if(!value||value==="N"){
    state.showSealList = false;
  }else{
    state.showSealList = true;
  }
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

const submitCoopSign = () => {
  return new Promise((resolve,reject)=>{
    saveAll().then(async()=>{
      // const isSameSignAs = await judgeSameSignAs();
      // if (isSameSignAs.length > 0){
      //   _this.$Message.error(isSameSignAs);
      //   return;
      // }
      const isNeedPrint = signInfoRef.value.getValue('isNeedPrint');
      const isExist = await judgeIsExistSealList();
      if (isNeedPrint === 'N' && isExist) {
        _this.$Modal.confirm({
          title: '确认操作',
          content: '用印申请列表中存在用印信息，请确认是否清空已录入的用印信息？',
          onOk: () => {
            deleteSealList();
            resolve();
          },
          onCancel: () => {
            signInfoRef.value.setValue('isNeedPrint','Y');
          }
        })
      } else {
        resolve();
      }
    }).catch(e=>{
      reject(e);
    });
  });
}

// 判断线上合同是否全部签约完成
const judgeSameSignAs = () => {
  return _this.voinfo.invoke('judgeSameSignAs',{
    suppCoopSignId:props.param.suppCoopSignId
  })
}

// 判断是否存在用印申请
const judgeIsExistSealList = () => {
  return _this.voinfo.invoke('judgeIsExistSealList',{
    suppCoopSignId:props.param.suppCoopSignId
  })
}

const deleteSealList = () => {
  _this.voinfo.invoke('deleteSealList',{
    suppCoopSignId:props.param.suppCoopSignId
  }).catch(err => {
    _this.$Message.error(err.message)
  });
}

const temporarilySave = async() => {
  const isNeedPrint = signInfoRef.value.getValue('isNeedPrint');
  const isExist = await judgeIsExistSealList();
  if (isNeedPrint === 'N' && isExist){
    _this.$Modal.confirm({
      title: '确认操作',
      content: '用印申请列表中存在用印信息，请确认是否清空已录入的用印信息？',
      onOk: () => {
        saveAllWithoutValidate();
        deleteSealList();
      },
      onCancel: () => {
        signInfoRef.value.setValue('isNeedPrint','Y');
      }
    })
  }else {
    saveAllWithoutValidate();
  }
}


const saveAllWithoutValidate = () => {
  // 1、保存供应商准入基本信息
  Promise.all([
    // 1、保存签约信息
    signInfoRef.value.saveWithoutValidate(),
    // contractModuleRef.value.saveWithoutValidate(),
  ]).then(res=>{
    _this.$Message.success('保存成功');
    refresh();
  }).catch(e=>{
    _this.$Message.error(e.message||'保存失败');
  })
}

const saveAll = () => {
  // 1、保存供应商准入基本信息
  return new Promise((resolve,reject)=>{
    Promise.all([
      // 1、保存合作信息
      signInfoRef.value.saveInfo(),
    ]).then(res=>{
      resolve()
    }).catch(e=>{
      reject(e)
    });
  });
}

const hfQuery = () => {
  const suppId = _this.voinfo.getValue('suppId');
  const customerName = _this.voinfo.getValue('suppName');
  const certNo = _this.voinfo.getValue('idNo');
  let filterRows = [];
  _this.$rest.post(`/supp/access/hfQueryAndLegal`,{
    suppId,
    procId :props.param.procId,
    objectId :props.param.objectId,
    objectType :'CoopSign'
  }).then(res=>{
      taskFileRefresh();
      res.forEach(row=>{
      if(!filterRows.find(item=>item.customerName===row.customerName)){
        filterRows.push(row)
      }
    })
    if (!filterRows || filterRows.size() === 0) {
      _this.$Message.error('请先查询法诉信息！')
    }else{
      _this.$Message.success('法诉查询成功，已更新附件')
      // _this.$flexTabs.open('法诉详情', 'Public/Risk/hf/HfRiskInfoTab', {cust :filterRows});
    }
    }  
  ).catch(err => {
    _this.$Message.error('法诉信息查询，返回数据解析异常，请联系管理员！')
    console.log('法诉信息查询，返回数据解析异常，请联系管理员！' + err.message);
  });
}

const getValue = (code) => {
  return _this.voinfo.getValue(code)
}

const taskFileRefresh = () => {
  props.getSubRegionComponent&&props.getSubRegionComponent('TaskFile').tableRefresh&&props.getSubRegionComponent('TaskFile').tableRefresh()
}

const setItemRequired = (code,required) => {
  signInfoRef.value&&signInfoRef.value.setItemRequired(code, required);
}

const saveInfo = () => {
  return _this.voinfo.saveData()
}

const refresh = () => {
  _this.voinfo.refresh()
}

const setSignInfoApproveReady = ()=>{
  state.signInfoApproveReady = true
}

const render = () => {
  return (
      <div>
        {state.signInfoApproveReady&&
          <DetailInfo
              dataFormId="supplier-CooperationSignApply"
              params={{suppAccessId: props.param.suppAccessId}}
              formReady={formReady}
              dataReady={dataReady}
              contextPath={'cust'}
              saveMessageEnable={false}
              reading={true}
          />
        }
        {state.showSharedCreditSupplierList&&<SupplierSharedCreditList  getSubRegionComponent={props.getSubRegionComponent} suppAccessId = {props.param.suppAccessId} procId = {props.param.procId} hfButtonFlag={state.hfButtonFlag} objectId = {props.param.objectId} readOnly={_this.roReadOnly}  getValue={getValue}/>}
        <SupplierCooperationInfo ref={coopInfoRef} suppAccessId={props.param.suppAccessId} readOnly={true}/>
        <SignInfo ref={signInfoRef} setSignInfoApproveReady={setSignInfoApproveReady} suppCoopSignId={props.param.suppCoopSignId} taskDefKey={props.param.workflowTask.taskDefKey} readOnly={_this.roReadOnly} isNeedPrintChangeEvent = {isNeedPrintChangeEvent}/>
        {state.signInfoApproveReady&&<GenerateContractModule ref={contractModuleRef} suppCoopSignId={props.param.suppCoopSignId} getValue={getValue} setItemRequired={setItemRequired} taskDefKey={props.param.workflowTask.taskDefKey} readOnly={_this.roReadOnly}/>}
        {state.showSealList && <SealApplicationList ref={sealListRef} suppCoopSignId = {props.param.suppCoopSignId} taskDefKey={props.param.workflowTask.taskDefKey} readOnly={_this.roReadOnly} refresh={refresh}/>}
        <ContactPersonList suppAccessId = {props.param.suppAccessId}/>
      </div>
  )
}

defineExpose({
  temporarilySave,
  submitCoopSign,
  saveInfo,
  refresh,
  getValue,
  setItemRequired
})
</script>
<style lang="less">

</style>
