<template>
  <component :is='_renderSupplierInfo'></component>
</template>

<script lang="jsx" setup>
import {DataTable, DetailInfo} from "@amix/components"

import SupplierDetail from "./SupplierDetail.vue";
import { nextTick } from "vue";

const {proxy} = getCurrentInstance()
const _this = proxy

const props = defineProps(["param", "reading","getSubRegionComponent","refreshProductDocumentList","refreshWeightedIncomeIndicators"])
_this.projManageId  = props.param.projManageId 
_this.pushProjAmt  = props.param.pushProjAmt 
_this.bizType  = props.param.bizType
_this.leaseListReady  = props.param.leaseListReady
const state = reactive({
    readOnly:props.reading,
    supplierList:[],
    refresh:false,
    supBaseInfo:{},
    supplierMaxSize:undefined
})
// const props = defineProps(["param"])
onMounted(() => {
  genData()
  _this.$rest.post('/param/getParamDTO',{
    paramCode:'SupplierConfig'
  },undefined,'config').then(res=>{
    if(res.code==='00000000'){
      state.supplierMaxSize = res?.data?.itemMap?.SupplierMaxSize?.value
    }
  })
})
const genData = () =>{
  return new Promise((resolve,reject)=>{
  _this.$rest.get(`/pre/projCredit/copySup/proj/${props.param.projManageId}`, {},undefined,'pre')
        .then(res => {
         state.supplierList = res;
         state.supBaseInfo={}
         state.options = res.map(supplier => {
          return {
            tab: supplier.custName,
            key: supplier.id,
            custId:supplier.custId,
            custName:supplier.custName,
            supplierRating:supplier.supplierRating,
            content: <SupplierDetail
              ref={instance => state.supBaseInfo[supplier.id] = instance}
              getSubRegionComponent={props.getSubRegionComponent}
              refreshWeightedIncomeIndicators={props.refreshWeightedIncomeIndicators}
              param={{
                ...props.param,
                projManageId : props.param.projManageId,
                supId : supplier.id,
                lesseeId:props.param.lesseeId,
                supplierRating:supplier.supplierRating,
                pushProjRisk:props.param.pushProjRisk,
                bizType : props.param.bizType,
                saveBaseInfo:props.param.saveBaseInfo,
                refreshBaseInfo:props.param.refreshBaseInfo,
                bizDirectionBig :props.param.bizDirectionBig,
                leaseListReady : props.param.leaseListReady,
                refreshGuarList : props.param.refreshGuarList,
                pushProjAmt :props.param.pushProjAmt}} 
              reading={state.readOnly}
              supplier={supplier}/>
          };
          });
          resolve()
    })
    .catch(error => {
        // 处理异常
      reject(error)
    })
  })

}
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}
const pushBizDirectionBig = (value) => {
  for (let key of Object.keys(state.supBaseInfo)){
    state.supBaseInfo[key]?.pushBizDirectionBig(value)
  }

}
const pushBizType = (value) => {
  for (let key of Object.keys(state.supBaseInfo)){
    state.supBaseInfo[key]?.pushBizType&&state.supBaseInfo[key]?.pushBizType(value)
  }
}

const autoRefreshPayment = (value) => {
  for (let key of Object.keys(state.supBaseInfo)){
    state.supBaseInfo[key]?.autoRefreshPayment&&state.supBaseInfo[key]?.autoRefreshPayment(value)
  }
}
const onEdit = (targetKey, action) => {

  if(action=='add'){
    add();
  }
  if(action=='remove'){
    const custId = state.options.filter(it=>it.key === targetKey)[0].custId
    const custName = state.options.filter(it=>it.key === targetKey)[0].custName
    remove(targetKey,custId,custName)
  }
}
const _selectRow = (keys, rows) => {
  _this.rows = rows
}
const formReady =(voList)=>{
  _this.creditList = voList
  voList.addTemplate([
    <div style="font-weight: bold; color:red;margin-right: 20px;">请录入搜索条件，搜索后展示所查询的供应商信息！</div>
  ]);
}
const add = () => {
  if(state.supplierMaxSize!==undefined){
    if(state.options.length>=state.supplierMaxSize){
      _this.$Message.warn('最多只能添加'+state.supplierMaxSize+'个供应商！')
      return;
    }
  }
  _this.$openModal(<DataTable
        dataFormId="credit-PickSupInfo"
        params={{}}
        openAdSearch={true}
        formReady={formReady}
        pageSize={10}
        title = '请选择供应商'
       
      />, {
    title: '请选择供应商',
    width:'80%',
    defaultButton: true,
    onOk(modal, component, btn) {
      const selectRow = _this.creditList.getSelectedRow();
          if (!selectRow) {
            _this.$Notify.warn(langData.base.app.asset.selectData);
            btn.setLoading(false);
            return;
          }
          _this.$rest.post(`/pre/projCredit/copySup/addSup`, {projId:_this.projManageId,suppId:selectRow.suppId})
          .then(res => {
            if (res && res.code === '00000000') {
              _this.$rest.get(`/pre/projCredit/cust/updateCopyRoleProjProductDocumentList/${_this.projManageId}/${props.param.productId}/${res.data.custId}/${res.data.custName}/${'Supplier'}/${'0'}`)
                  .then(res => {
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList && props.refreshProductDocumentList()
                    }
                  }).catch(error => {
                // 处理异常
                console.log('更新供应商信息发生错误:' + error);
              })
            }
            genData()
            modal.close();
          })
          .catch(error => {
              // 处理异常
              _this.$Message.error(error.message)
              modal.close();
          })

          
    },
    onCancel(a, b) {
        // 处理取消按钮的点击事件
    }
})
}
const remove = (targetKey,custId,custName) => {
  _this.$rest.post(`/credit/checkProjContractSupEquip/${_this.projManageId}/${targetKey}`)
      .then(res => {
        if (!res) {
          _this.$Message.error('该供应商的租赁物已被已起租的合同引用不可删除！')
          return;
        }else {
          _this.$Modal.confirm({
            title: "将要删除供应商信息",
            content: "确认删除吗",
            onOk: () => {
              _this.$rest.get(`/pre/projCredit/cust/updateCopyRoleProjProductDocumentList/${_this.projManageId}/${props.param.productId}/${custId}/${custName}/${'Supplier'}/${'1'}`)
                  .then(res => {
                    debugger
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList && props.refreshProductDocumentList()

                    }
                  }).catch(error => {
                // 处理异常
                console.log('删除供应商信息发生错误:' + error);
              })
              _this.$rest.get(`/pre/projCredit/copySup/delSup/${targetKey}`, {})
                  .then(res => {
                    if (res) {
                      props.param.refreshGuarList &&props.param.refreshGuarList();
                      props.param.refreshBaseInfo&&props.param.refreshBaseInfo().then(res=>{
                        _this.$Message.success(langData.base.appframe.common.saveSuccess)
                        refresh()

                      })

                    } else {
                      _this.$Message.error(langData.base.appframe.common.saveFailed)
                    }
                  })
                  .catch(error => {
                    // 处理异常
                  })
            },
          });
        }
      })
}

const _renderSupplierInfo = () => {
  if(state.refresh) {
    return null;
  }
  return (
    <div class={"supplierInfo-tab"}><Tabs class="snapTabs"
      options={state.options}  hideAdd={state.readOnly} onEdit={onEdit}  closable={!state.readOnly} type="editable-card">
      </Tabs></div>
  
  )
}
const getSave = ()=>{
  let result = [];
  for (let key of Object.keys(state.supBaseInfo)){
    result.push(state.supBaseInfo[key].getSave())
  }
  return result;
}
const refreshCalculateInfo = (bizDirectionSmall,bizType)=>{
  let result = [];
  for (let key of Object.keys(state.supBaseInfo)){
    result.push(state.supBaseInfo[key].refreshCalculateInfo(bizDirectionSmall,bizType))
  }
  return result;
}
const beforeSubmit = ()=>{
  let result = [];
  for (let key of Object.keys(state.supBaseInfo)){
    result.push(state.supBaseInfo[key].beforeSubmit())
  }
  return new Promise((resovle,reject)=>{
    Promise.all(result).then(r=>{
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}

const refresh = ()=>{
  state.options = []
  state.refresh = true;
  nextTick(()=>{
    state.refresh = false
    genData();
  })
}

defineExpose({
  // 暴露方法供父组件调用
  beforeSubmit,
  getSave,
  pushBizDirectionBig,
  pushBizType,
  refresh,
  refreshCalculateInfo,
  autoRefreshPayment
})
</script>
<style lang='less'>
.supplierInfo-tab {
  position: relative;
  .ant-tabs-nav-add{
    &::after {
      content: '新增供应商';
      margin-left: 4px;
    }
  }
}
</style>
