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

import SupplierAccessHistoryList from './SupplierAccessHistoryList.vue'
import SupplierSharedCreditStartList from './SupplierSharedCreditStartList.vue'
import SupplierCooperationInfo from './SupplierCooperationInfo.vue'
import SupplierTransactionStructureInfo from './SupplierTransactionStructureInfo.vue'
import SupplierCreditInfo from './SupplierCreditInfo.vue'
import SuppMaterialList from './SuppMaterialList.vue'
import { useAppStore } from '@/stores/app'
const store = useAppStore()


const props = defineProps(['suppAccessId','flowType','getSubRegionComponent'])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
const sharedListRef=ref();
const coopInfoRef=ref();
const ctructInfoRef=ref();
const creditInfoRef=ref();
const state = reactive({
  showSharedCreditSupplierList:false,
})

_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo
  _this.voinfo.setItemNotes('suppAccessNo', () => {
    return <Button permissionCode= "B35" onClick={() => viewHistoryAccess()} type='thirdly'>查看历史准入</Button>;
  }, true);
  _this.voinfo.setItemNotes('supplierRating', () => {
    return <Button onClick={() => hfQuery()} type='thirdly'>法诉查询</Button>;
  }, true);
  isCreditShareChangeEvent(_this.voinfo.getValue('isCreditShare'))
  _this.voinfo.setItemOnChange('isCreditShare', value => isCreditShareChangeEvent(value));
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
  judgeBlackListType();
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

const hfQuery = () => {
  const suppId = _this.voinfo.getValue('suppId');
  const customerName = _this.voinfo.getValue('suppName');
  const certNo = _this.voinfo.getValue('idNo');
  _this.$rest.post(`/supp/access/hfQuery`,{
    suppId,
    procId :props.param.procId,
    objectId :props.param.suppAccessId,
    objectType :'Access'
  }).then(data=>{
    taskFileRefresh()
    let filterRows = [{
      reportId:data,
      customerId :suppId,
      customerName,
      certNo
    }];
    _this.$Message.success('法诉查询成功，已更新附件')
    // _this.$flexTabs.open('法诉详情', 'Public/Risk/hf/HfRiskInfoTab', {cust :filterRows})
  }).catch(err => {
    _this.$Message.error('法诉信息查询，返回数据解析异常，请联系管理员！')
    console.log('法诉信息查询，返回数据解析异常，请联系管理员！' + err.message);
  });
}

const taskFileRefresh = () => {
  props.getSubRegionComponent&&props.getSubRegionComponent('TaskFile').tableRefresh&&props.getSubRegionComponent('TaskFile').tableRefresh()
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
const getValue=(code)=>{
  return _this.voinfo.getValue(code)
}

const submit = async() => {
  const isCreditShare = _this.voinfo.getValue('isCreditShare');
  const isExist =await judgeIsExistSharedList();
  if (isCreditShare === 'N' && isExist){
    _this.$Modal.confirm({
      title: '确认操作',
      content: '本笔准入中已添加共享额度供应商，切换为独立额度后，将清空共享额度供应商列表记录，请确认是否继续操作？',
      onOk: () => {
        saveAll().then(()=>{
          deleteSharedList();
          closeTab();
        })
      }
    })
  }else {
    saveAll();
    closeTab();
  }
}

const temporarilySave = async() => {
  const isCreditShare = _this.voinfo.getValue('isCreditShare');
  const isExist =await judgeIsExistSharedList();
  if (isCreditShare === 'N' && isExist){
    _this.$Modal.confirm({
      title: '确认操作',
      content: '本笔准入中已添加共享额度供应商，切换为独立额度后，将清空共享额度供应商列表记录，请确认是否继续操作？',
      onOk: () => {
        saveAllWithoutValidate();
        deleteSharedList();
      }
    })
  }else {
    saveAllWithoutValidate();
  }
}


const saveAllWithoutValidate = () => {
  // 1、保存供应商准入基本信息
  Promise.all([
    saveWithoutValidate(),
    // 1、保存合作信息
    coopInfoRef.value.saveWithoutValidate(),
    ctructInfoRef.value.saveWithoutValidate(),
    creditInfoRef.value.saveWithoutValidate(),
  ]).then(res=>{
    _this.$Message.success('保存成功');
    sharedListRef.value?.tableRefresh()
    refresh();
  }).catch(e=>{
    _this.$Message.error(e.message||'保存失败');
  })
}

const saveAll = () => {
  // 1、保存供应商准入基本信息
  return new Promise((resolve,reject)=>{
    Promise.all([
      saveInfo(),
      // 1、保存合作信息
      coopInfoRef.value.saveInfo(),
      ctructInfoRef.value.saveInfo(),
      creditInfoRef.value.saveInfo(),
    ]).then(res=>{
      submitFlow()
      sharedListRef.value?.tableRefresh()
      resolve()
    }).catch(e=>{
      _this.$Message.error(e.message||'保存失败');
      reject(e)
    });
  });
}



// 判断是否存在共享额度
const judgeIsExistSharedList = () => {
  return _this.voinfo.invoke('judgeIsExistSharedList',{
    suppAccessId:props.suppAccessId
  })
}

const deleteSharedList = () => {
  _this.voinfo.invoke('deleteSharedList',{
    suppAccessId:props.suppAccessId
  }).catch(err => {
    _this.$Message.error(err.message)
  });
}

const submitFlow = () => {
  _this.voinfo.invoke('commitFlow',{
    suppAccessId:props.suppAccessId,
    flowType:props.flowType
  }).then((value) => {
    _this.$Message.success('提交成功');
  }).catch(err => {
    _this.$Message.error(err.message)
  });
}


const saveInfo = () => {
  return _this.voinfo.saveData()
}

const saveWithoutValidate = () => {
  return _this.voinfo.saveWithoutValidate()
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
      <TopFixed title={
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <Button type="primary" onClick={temporarilySave}>暂存</Button>
          <Button type="dashed" onClick={submit}>提交</Button>
          <Button type="text" onClick={closeTab}>取消</Button>
        </div>
      }>
      <div>
        <DetailInfo
            dataFormId="supplier-SupplierAccessChange"
            params={{suppAccessId: props.suppAccessId}}
            formReady={formReady}
            dataReady={dataReady}
            saveMessageEnable={false}
            contextPath={'cust'}
            reading={_this.roReadOnly}
        />
        {state.showSharedCreditSupplierList&&<SupplierSharedCreditStartList ref={sharedListRef} getSubRegionComponent={props.getSubRegionComponent} suppAccessId = {props.suppAccessId} procId = {props.param.procId} refresh={refresh} getValue={getValue}/>}
        <SupplierCooperationInfo ref={coopInfoRef} suppAccessId = {props.suppAccessId}/>
        <SupplierTransactionStructureInfo  ref={ctructInfoRef} suppAccessId = {props.suppAccessId}/>
        <SupplierCreditInfo ref={creditInfoRef} suppAccessId = {props.suppAccessId}/>
        <SuppMaterialList getValue={getValue} objectId = {props.param.suppAccessId} objectType = {'Access'}/>
      </div>
      </TopFixed>
  )
}

defineExpose({
  saveInfo,
  refresh
})
</script>
<style lang="less">

</style>
