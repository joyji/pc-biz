<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import AddEnterpriseInfo from './AddEnterpriseInfo.vue'
import CircularJSON from 'circular-json'
import {cache} from '@amix/tools'

import SpecialEventInfo from '../RelationPages/SpecialEventInfo.vue'

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
})

const state = reactive({
  custId:String,
  param:Object,
  model:null,
})

const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.addButton(
      [{
        name: langData.base.appframe.system.add,
        type: 'primary',
        icon: 'Icon-Btn-Add-2',
        permissionCode: 'B3',
        onClick: addCust
      }, {
        selectBind: true,
        name: "修改",
        type: 'primary',
        permissionCode: 'B5',
        onClick: editCust
      }, {
        name: "权限申请",
        type: "secondary",
        permissionCode: 'B7',
        selectBind: false,
        onClick: turnOverAllowHold
      }, {
        name: "权限移交",
        selectBind: false,
        permissionCode: 'B8',
        type: "secondary",
        onClick: shareCustomerAllow
      }, {
        name: "权限分配",
        type: "secondary",
        permissionCode: 'B9',
        selectBind: false,
        onClick: openPermitApplySummary
      }, {
        name: "特殊事项",
        type: "secondary",
        permissionCode: 'B10',
        selectBind: true,
        onClick: addSpecialEventInfo
      }]
  )
  insThis.voList.setColumnTemplate('custName', (text, record, i) => {
    return <a onClick={() => toDetail(record,true)}>{text}</a>;
  })

  // let addressDict = insThis.voList.getColumnDict('provinceCity')
  // insThis.voList.setColumnDict('provinceCity',addressDict.map(item=>removeThirdLevelChildren(item))
  // )
  insThis.voList.setColFixed(['custCode','custName'],'left')
}


const removeThirdLevelChildren = (obj,level=1)=>{
  if(Array.isArray(obj.children)){
    obj.children = obj.children.map(child=>{
      return removeThirdLevelChildren(child,level+1)
    })
    if(obj.code==='110000'||obj.code==='120000'||obj.code==='310000'||obj.code==='500000'||level ==2){
      delete obj.children

    }

  }
  return obj
}

const addSpecialEventInfo =()=>{
  const record = insThis.voList.getSelectedRows()[0]
  _this.$openModal(<SpecialEventInfo param={{custId:record.id}}/>, {
      title: '新增特殊事项',
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {      
        component.addSave((errors, values) => {
          if (!errors) {
            modal.close();
          }
          tableRefresh();
        })     
      },
      refresh:() => {/* 保存后刷新处理 */}
    })
  // _this.$flexTabs.open('特殊事项','Cust/CustomerMana/RelationPages/SpecialEventInfo',{
  //   id :record.id,

  // })
}

const dataReady = (voList) => {
  insThis.voList = voList
  insThis.voList.getData().forEach((item)=>{
    item.provineCity = (item.regAddressProvince?insThis.voList.getDictItem('provineCity',item.regAddressProvince)?.['name']:'')+(item.regAddressCity?insThis.voList.getDictItem('provineCity',item.regAddressCity)?.['name']:'');
  })


}
///定义组件引用对象
const addEnterpriseInfoRef=ref({});

const closeModel= ()=>{
  state.model.close()
}

let isAddingCust=false;//标记是否正在新增法人客户，避免用户重复点击
const addCust = () => {
  state.model = _this.$openModal(<AddEnterpriseInfo param={{turnOverAllowHold:turnOverAllowHold,closeModel:closeModel}} ref={addEnterpriseInfoRef}/>, {
      title: '新增法人客户',
      defaultButton: true,
      width:'480px',
      ...props,
      onOk: (modal, component) => { 
        addEnterpriseInfoRef.value.getVoInfo().validate(error=>{
          if(!error){
            _this.$Modal.confirm({
                title:'提示',
                content:`请确认【${addEnterpriseInfoRef.value.getVoInfo().getValue('custName')}】客户的证件号码【${addEnterpriseInfoRef.value.getVoInfo().getValue('custCertificateNo')}】是否填写准确，确认后系统不支持修改!`,
                onOk:async ()=>{
                  if(isAddingCust) return;
                  isAddingCust=true;
                  //调用AddEnterpriseInfo 组件的保存方法，保存成功之后，调用toDetail方法      
                  await addEnterpriseInfoRef.value.saveaddEnterpriseInfo(toDetailInvokeAndCloseModal);  
                  isAddingCust=false;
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

const toDetail = (record,readOnly)=> {
  _this.$flexTabs.open(record.custName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    id :record.id,
    readOnly,
    refreshTable:()=>insThis.voList.refresh()
  })
}

const toDetailInvokeAndCloseModal = (record,readOnly)=> {
state.model && state.model.close();
state.model = null
  _this.$flexTabs.open(record.custName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    id :record.id,
    readOnly,
    refreshTable:()=>insThis.voList.refresh(),
    QCCFlag:true
  })
  tableRefresh()
}


const toUpdateDetail = (record,readOnly)=> {
  state.model = null
  _this.$flexTabs.open(record.custName,'Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    id :record.id,
    authCheck: true,
    refreshTable:()=>insThis.voList.refresh(),
    readOnly
  })
  tableRefresh()
}

const turnOverAllowHold = () => {
  _this.$openLoading()
  _this.$rest.get(`/cust/permission/startEntPermissionApply`).then((res) => {
    _this.$closeLoading()
    _this.$flexTabs.open('权限申请','Cust/CustomerMana/Permission/CustPermissionApply',{
      record:res.record,
      custType:'company'
    })
  }).catch(e=>{
    _this.$closeLoading()

    _this.$Message.error(e.message || '发起失败');
  })
}

const shareCustomerAllow = () => {
  _this.$openLoading()

  _this.$rest.get(`/cust/permission/startEntPermissionTransfer`).then((res) => {
    _this.$flexTabs.open('权限移交','Cust/CustomerMana/Permission/CustPermissionTransfer',{
      record:res.record,
      custType:'company'
    })
    _this.$closeLoading()

  }).catch(e=>{
    _this.$closeLoading()

    _this.$Message.error(e.message || '发起失败');
  })
}

const openPermitApplySummary = () => {
  _this.$flexTabs.open('权限分配','Cust/CustomerMana/EnterpriseList/EntPermissionAllocation',{
    custType:'company'
  })
}

const editCust = () => {
      const record = insThis.voList.getSelectedRows()[0]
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
            //未生效  创建人或归属人为自己可以修改
      if(flag1){
        if (record.dataStatus === 'INACTIVE') {
                    toDetail(record,false)
                } else {
                  toUpdateDetail(record,false)
                }
      }else{
          if('INACTIVE' === record.dataStatus){
                if(user === record.createBy || user === record.userCode){
                  if (record.dataStatus === 'INACTIVE') {
                    toDetail(record,false)
                  } else {
                    toUpdateDetail(record,false)
                  }
                }else{
                  _this.$Message.error("您尚未拥有该客户维护权限")

                }
      }else{
              //生效 1.资产角色可以修改
              //2.非资产角色有创建商机权或者归属权可以修改
          if(flag || record.authType.match('AttributionAuth') || record.authType.match('createBusinessAuth')) {
              if (record.dataStatus === 'INACTIVE') {
                        toDetail(record,false)
              } else {
                toUpdateDetail(record,false)
              }
          }else {
              _this.$Message.error("您尚未拥有该客户维护权限")

          }
      }
      }
      
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const _render= () => {
  return (
      <DataTable
         dataFormId="cust-cust_enterprise_list"
         formReady={formReady}
         pageSize={20}
         autoScroll={true}
         dataReady={dataReady}
         contextPath={'cust'}
         simpleTable={true}
         params={{}}
      />
  )
}
</script>
<style lang='less'>
</style>

