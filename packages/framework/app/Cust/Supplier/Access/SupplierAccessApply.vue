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
import { useAppStore } from '@/stores/app'
const store = useAppStore()


const props = defineProps(['param','readOnly','addTips','getSubRegionComponent'])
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
    return <Button onClick={() => viewHistoryAccess()} type='thirdly'>查看历史准入</Button>;
  }, true);
  if (!_this.roReadOnly){
    _this.voinfo.setItemNotes('supplierRating', () => {
    return <Button onClick={() => hfQuery()} type='thirdly'>法诉查询</Button>;
    }, true);
  }
  isCreditShareChangeEvent(_this.voinfo.getValue('isCreditShare'))
  _this.voinfo.setItemOnChange('isCreditShare', value => isCreditShareChangeEvent(value));
  // 设置流程类型:apply : 供应商准入申请，change:供应商准入变更
  _this.voinfo.setValue('flowType', props.param.flowType);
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


const hfQuery = () => {
  const suppId = _this.voinfo.getValue('suppId');
  const customerName = _this.voinfo.getValue('suppName');
  const certNo = _this.voinfo.getValue('idNo');
  let filterRows = [];
  _this.$rest.post(`/supp/access/hfQueryAndLegal`,{
    suppId,
    procId :props.param.procId,
    objectId :props.param.suppAccessId,
    objectType :'Access'
  }).then(
    res=>{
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
      // _this.$flexTabs.open('法诉详情', 'Public/Risk/fs/FsRiskInfoTab', {cust :filterRows});
    }
    }  
  ).catch(err => {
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

const submitAccess = () => {
  return new Promise((resolve,reject)=>{
    saveAll().then(async () => {
      const isCreditShare = _this.voinfo.getValue('isCreditShare');
      if(isCreditShare === 'Y'){
        const shareds = sharedListRef.value.getData().filter(item => item.creditType !== 'Access');
        if(shareds.length === 0){
          _this.$Message.warn('共享授信时，共享供应商列表中必须包含除准入供应商外的其他供应商');
          return;
        }
      }
      const isExist = await judgeIsExistSharedList();
      if (isCreditShare === 'N' && isExist) {
        _this.$Modal.confirm({
          title: '确认操作',
          content: '本笔准入中已添加共享额度供应商，切换为独立额度后，将清空共享额度供应商列表记录，请确认是否继续操作？',
          onOk: () => {
            deleteSharedList();
            resolve();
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

const saveAll = () => {
  // 1、保存供应商准入基本信息
  return new Promise((resolve,reject)=>{
    creditInfoRef.value.saveInfo().then(data=>{
      Promise.all([
        judgeInfo(),
        saveInfo(),
        coopInfoRef.value.saveInfo(),
        ctructInfoRef.value.saveInfo()
      ]).then(res=>{
        resolve();
        sharedListRef.value?.tableRefresh()
      }).catch(e=>{
        reject(e)
      });
    }).catch(e=>{
      reject(e)
    })
  });
}

const judgeInfo = () => {
  const isCreditShare = _this.voinfo.getValue('isCreditShare');
  if (state.showSharedCreditSupplierList && sharedListRef.value.judgeInfo(isCreditShare) === 1){
    throw new Error("请完善共享供应商额度信息!");
  }
}

const saveInfo = () => {
  return _this.voinfo.saveData();
}

// 判断是否存在共享额度
const judgeIsExistSharedList = () => {
  return _this.voinfo.invoke('judgeIsExistSharedList',{
    suppAccessId:props.param.suppAccessId
  })
}


const deleteSharedList = () => {
  _this.voinfo.invoke('deleteSharedList',{
    suppAccessId:props.param.suppAccessId
  }).catch(err => {
    _this.$Message.error(err.message)
  });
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
  creditInfoRef.value.saveWithoutValidate().then(() => {
    Promise.all([
      saveWithoutValidate(),
      // 1、保存合作信息
      coopInfoRef.value.saveWithoutValidate(),
      ctructInfoRef.value.saveWithoutValidate()
    ]).then(res=>{
      _this.$Message.success('保存成功');
      sharedListRef.value?.tableRefresh()
      refresh();
    })
  }).catch(e=>{
    _this.$Message.error(e.message||'保存失败');
  })

}

const saveWithoutValidate = () => {
  return _this.voinfo.saveWithoutValidate()
}

const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}

const refreshCreditLimit = (prepayCreditAmt,noInvoiceCreditAmt,suppType,supplierRating) => {
  _this.voinfo.setValue('prepayCreditAmt', prepayCreditAmt);
  _this.voinfo.setValue('noInvoiceCreditAmt', noInvoiceCreditAmt);
  _this.voinfo.setValue('suppType', suppType);
  _this.voinfo.setValue('supplierRating', supplierRating);
}

const refresh = () => {
  _this.voinfo.refresh()
}

const setItemRequiredByCode = (code,value) => {
  creditInfoRef.value.setItemRequiredByCode(code,value);
}

const render = () => {
  return (
      <div>

        <DetailInfo
            dataFormId="supplier-SupplierAccessApply"
            params={{suppAccessId: props.param.suppAccessId}}
            formReady={formReady}
            contextPath={'cust'}
            dataReady={dataReady}
            saveMessageEnable={false}
            reading={_this.roReadOnly}
        />
          {state.showSharedCreditSupplierList&&<SupplierSharedCreditStartList ref={sharedListRef} getSubRegionComponent={props.getSubRegionComponent} suppAccessId = {props.param.suppAccessId} procId = {props.param.procId} readOnly={_this.roReadOnly} refresh={refreshCreditLimit} getValue={getValue}/>}
        <SupplierCooperationInfo ref={coopInfoRef} suppAccessId = {props.param.suppAccessId} readOnly={_this.roReadOnly} setItemRequiredByCode = {setItemRequiredByCode}/>
        <SupplierTransactionStructureInfo  ref={ctructInfoRef} suppAccessId = {props.param.suppAccessId} readOnly={_this.roReadOnly}/>
        <SupplierCreditInfo getValue={getValue} ref={creditInfoRef} suppAccessId = {props.param.suppAccessId} readOnly={_this.roReadOnly}/>
      </div>
  )
}

defineExpose({
  temporarilySave,
  submitAccess,
  saveInfo,
  refreshCreditLimit,
  setItemRequiredByCode
})
</script>
<style lang="less">

</style>
