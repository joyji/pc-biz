<template>
  <component :is='_renderIndividual'></component>
</template>

<script lang="jsx" setup>

import IndividualInfo from './IndividualInfo.vue'
import AddIndividualInfo from './AddIndividualInfo.vue'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param:Object
})

const state = reactive({
  param:Object,
  model:null,
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
      [{
        name: langData.base.appframe.system.add,
        type: 'primary',
        icon: 'Icon-Btn-Add-2',
        permissionCode: 'B11',
        onClick: addIndividual
      }, {
        selectBind: true,
        name: '修改',
        type: 'primary',
        permissionCode: 'B12',
        onClick: editIndividual
      }, {
        name: '权限申请',
        type: 'secondary',
        permissionCode: 'B14',
        onClick: turnOverAllowHold
      }, {
        name: '权限移交',
        type: 'secondary',
        permissionCode: 'B15',
        onClick: shareCustomerAllow
      }, {
        name: '权限分配',
        type: 'secondary',
        permissionCode: 'B16',
        onClick: openPermitApplySummary
      }]
  )
  _this.voList.setColumnTemplate('custName', (text, record, i) => {
    return <a onClick={() => toDetail(record,true)}>{text}</a>;
  })
  _this.voList.setColFixed(['custCode','custName'],'left')
}

const turnOverAllowHold = () => {
  _this.$openLoading()

  _this.$rest.get(`/cust/permission/startIniPermissionApply`).then((res) => {
    _this.$flexTabs.open('权限申请','Cust/CustomerMana/Permission/CustPermissionApply',{
      record:res.record,
      custType:'person'
    })
    _this.$closeLoading()

  }).catch(e=>{
    _this.$closeLoading()

    _this.$Message.error(e.message || '发起失败');
  })
}

const shareCustomerAllow = () => {
  _this.$openLoading()

  _this.$rest.get(`/cust/permission/startIndiPermissionTransfer`).then((res) => {
    _this.$flexTabs.open('权限移交','Cust/CustomerMana/Permission/CustPermissionTransfer',{
      record:res.record,
      custType:'person'
    })
    _this.$closeLoading()

  }).catch(e=>{
    _this.$closeLoading()

    _this.$Message.error(e.message || '发起失败');
  })
}
const openPermitApplySummary = () => {
  _this.$flexTabs.open('权限分配','Cust/CustomerMana/Individual/IndividualPermissionAllocation',{
    custType:'person'
  })
}

const toDetail = (record,readOnly)=> {
  // state.model && state.model.close();
  _this.$flexTabs.open(record.custName,'Cust/CustomerMana/Individual/IndividualInfo',{
    id :record.id,
    readOnly,
    refreshTable:()=>_this.voList.refresh()
  })
}

const toDetailInvoke = (record,readOnly)=> {
  state.model && state.model.close();
  _this.$flexTabs.open(record.custName,'Cust/CustomerMana/Individual/IndividualInfo',{
    id :record.id,
    readOnly,
    refreshTable:()=>_this.voList.refresh()
  })
}

const dataReady = (voList) => {
  _this.voList = voList
  _this.voList.getData().forEach((item)=>{
    item.provineCity =(item.householdAddressProvince?_this.voList.getDictItem('provinceCity',item.householdAddressProvince)?.['name']:'')+(item.householdAddressCity?_this.voList.getDictItem('provinceCity',item.householdAddressCity)?.['name']:'')
  })
};

const closeModel= ()=>{
  state.model.close()
}
let isAddingPerson=false;
const addIndividual = () => {
  state.model = _this.$openModal(<AddIndividualInfo param={{turnOverAllowHold:turnOverAllowHold,closeModel:closeModel}}/>, {
      title: '新增自然人客户',
      defaultButton: true,
      width:'480px',
      ...props,
      onOk: (modal, component) => {
        component.getVoInfo().validate(error=>{
          if(!error){
            _this.$Modal.confirm({
              title:'提示',
              content:`请确认【${component.getVoInfo().getValue('custName')}】客户的证件号码【${component.getVoInfo().getValue('custCertificateNo')}】是否填写准确，确认后系统不支持修改!`,
              onOk:async ()=>{
                if(isAddingPerson) return;
                isAddingPerson=true;
                await component.saveAddInfo(toDetailInvoke)
                tableRefresh()
                isAddingPerson=false;
              }
            }) 
          }
        })
      },
      onCancel:()=>{
        state.modal = null;
      },
      refresh:() => {/* 保存后刷新处理 */}
    })

}

const editIndividual = () => {
  const record = _this.voList.getSelectedRows()[0]
  const roles = _this.$cache.getUser().roles;
      const user = _this.$cache.getUser().id
        let flag = false
      //资产角色
      if  (roles) {
              roles.forEach(function(item, index, array) {
                if (item.code === 'R0504'  || item.code === 'R0502' || item.code === 'R0514' || item.code === 'R0501' || item.code === 'R0503') flag = true
              })
      }
      let flag1 = false
      //业务支持
      if  (roles) {
              roles.forEach(function(item, index, array) {
                if (item.code === 'R0205') flag1 = true
              })
      }
      if(flag1){
            toDetail(record,false)
      }else{
            //未生效  创建人或归属人为自己可以修改
          if('INACTIVE' === record.dataStatus){
                if(user === record.createBy || user === record.userCode){
                  toDetail(record,false)
                }else{
                  _this.$Message.error("您尚未拥有该客户维护权限")
                }
          }else{
                  //生效 1.资产角色可以修改
                  //2.非资产角色有创建商机权或者归属权可以修改
                  if(flag || record.authType.match('AttributionAuth') || record.authType.match('createBusinessAuth')) {
                    toDetail(record,false)
              }else {
                  _this.$Message.error("您尚未拥有该客户维护权限")

              }
          }
      }
      
}

const deleteIndividual = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderIndividual = () => {
  return (
      <DataTable
         dataFormId="cust-IndividualList"
         formReady={formReady}
         dataReady={dataReady}
         autoScroll={true}
         pageSize={20}
         contextPath={'cust'}
         params={{}}
         simpleTable={true}
      />
  )
}
</script>
<style lang='less'>
</style>

