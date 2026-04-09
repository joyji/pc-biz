<template>
  <component :is='_renderGuarenteeInformationInfo'></component>
</template>

<script lang="jsx" setup>
import {DataTable, DetailInfo} from "@amix/components"

import GuarenteeSingle from "./GuarenteeSingle.vue";
import { nextTick } from "vue";
import HistCoopProjectInfo from "../../../../../Public/Common/HistCoopProjectInfo.vue";

let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","refreshProductDocumentList","getSubRegionComponent"])
let insThis = {}
insThis.projManageId  = props.param.projManageId 
const state = reactive({
    readOnly:props.reading,
    projAmt:null,
    projAmtList:null
})
onUnmounted(()=>{

})
const addGuar = () => {
  let rowCount = insThis.voList.getData().length;
  _this.$openModal(<GuarenteeSingle 
        param={{guarId:null,
          projManageId:insThis.projManageId,
          rowCount:rowCount,
          projAmt:state.projAmt,
          projAmtList:state.projAmtList,
          lessorName:props.param.lessorName,
          lessorId:props.param.lessorId,
          actualControllerName:props.param.actualControllerName,
          bizType:props.param.bizType}} />, {
    title:"新增担保人",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      let rows =  insThis.voList.getData();
      let relrow = rows.filter(item => (component.getData().getValue('guaranteeType')===item.guaranteeType&&component.getData().getValue('idNo')===item.idNo));
      if (relrow&&relrow.length>0){
        component.saveGuarenteeSingle((errors, values) => {
          if(!errors){
            // 法人
            if (values.guarantorId !== null && values.custType === "CUST_INFO_COMPANY"){
              _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${values.guarantorId}/${values.guarantorName}/${'CompanyGuarantor'}/${'0'}`)
                  .then(res => {
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList&&props.refreshProductDocumentList()
                    }
                  }).catch(error => {
                // 处理异常
                console.log('更新担保人法人信息发生错误:'+error);
              })
            }
            // 自然人
            if (values.guarantorId !== null && values.custType === "CUST_INFO_PERSON"){
              _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${values.guarantorId}/${values.guarantorName}/${'NaturalGuarantor'}/${'0'}`)
                  .then(res => {
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList&&props.refreshProductDocumentList()
                    }
                  }).catch(error => {
                // 处理异常
                console.log('更新担保人自然人信息发生错误:'+error);
              })
            }
            // 法人 总公司（法人担保人）
            if (values.guarantorId !== null && values.custType === "CUST_INFO_COMPANY" && values.parentCompanyId !== null){
              _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${values.parentCompanyId}/${values.parentCompanyName}/${'GuarantorCorporation'}/${'0'}`)
                  .then(res => {
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList&&props.refreshProductDocumentList()
                    }
                  }).catch(error => {
                // 处理异常
                console.log('更新担保人总公司法人信息发生错误:'+error);
              })
            }
            modal.close();
          }
          _this.$closeLoading()
          tableRefresh();
        })
        // _this.$Modal.confirm({
        //       title: '请确认',
        //       content: '担保人已存在，请确认！',
        //       onOk: () => {
        //         _this.$openLoading('',2000)
        //
        //       },
        //       onCancel() {
        //       }
        // })
      } else {
        _this.$openLoading('', 2000)
        component.saveGuarenteeSingle((errors, values) => {
          if(!errors){
            // 法人
            if (values.guarantorId !== null && values.custType === "CUST_INFO_COMPANY"){
              _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${values.guarantorId}/${values.guarantorName}/${'CompanyGuarantor'}/${'0'}`)
                  .then(res => {
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList&&props.refreshProductDocumentList()
                    }
                  }).catch(error => {
                // 处理异常
                console.log('更新担保人法人信息发生错误:'+error);
              })
            }
            // 自然人
            if (values.guarantorId !== null && values.custType === "CUST_INFO_PERSON"){
              _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${values.guarantorId}/${values.guarantorName}/${'NaturalGuarantor'}/${'0'}`)
                  .then(res => {
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList&&props.refreshProductDocumentList()
                    }
                  }).catch(error => {
                // 处理异常
                console.log('更新担保人自然人信息发生错误:'+error);
              })
            }
            // 法人 总公司（法人担保人）
            if (values.guarantorId !== null && values.custType === "CUST_INFO_COMPANY" && values.parentCompanyId !== null){
              _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${values.parentCompanyId}/${values.parentCompanyName}/${'GuarantorCorporation'}/${'0'}`)
                  .then(res => {
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList&&props.refreshProductDocumentList()
                    }
                  }).catch(error => {
                // 处理异常
                console.log('更新担保人总公司法人信息发生错误:'+error);
              })
            }
            modal.close();
          }
          _this.$closeLoading()
          tableRefresh();
        })
      }
    },
    refresh: tableRefresh
  })
}
const tableRefresh = ()=>{
  insThis.voList.refresh()
  props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refresh()
}

const dataReady = (voList) => {
  insThis.voList = voList
}
const modifyGuar = () =>{
  let rowCount = insThis.voList.getData().length;
  const row = insThis.voList.getSelectedRow();
  let parentCompanyId = row.parentCompanyId;
  let parentCompanyName = row.parentCompanyName;
  _this.$openModal(<GuarenteeSingle
        param={{guarId:row.id,
          projManageId:insThis.projManageId,
          rowCount:rowCount,
          custType:row.custType,
          projAmtList:state.projAmtList,
          lessorName:props.param.lessorName,
          lessorId:props.param.lessorId,
          actualControllerName:props.param.actualControllerName,
          bizType:props.param.bizType}} />, {
    title:"修改担保人",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      let rows = insThis.voList.getData();
      let relrow = rows.filter(item => (component.getData().getValue('guaranteeType') === item.guaranteeType && component.getData().getValue('idNo') === item.idNo && component.getData().getValue('id') !== item.id));
      if (relrow && relrow.length > 0) {
        component.saveGuarenteeSingle((errors, values) => {
          if(!errors){
            if (parentCompanyId !== values.parentCompanyId){
              // 删除 法人 总公司（法人担保人）
              if (values.guarantorId !== null && values.custType === "CUST_INFO_COMPANY" && parentCompanyId !== null){
                _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${parentCompanyId}/${parentCompanyName}/${'GuarantorCorporation'}/${'1'}`)
                    .then(res => {
                      if (res && res.code === '00000000') {
                        props.refreshProductDocumentList&&props.refreshProductDocumentList()
                      }
                    }).catch(error => {
                  // 处理异常
                  console.log('删除担保人总公司法人信息发生错误:'+error);
                })
              }
              // 新增 法人 总公司（法人担保人）
              if (values.guarantorId !== null && values.custType === "CUST_INFO_COMPANY" && values.parentCompanyId !== null){
                _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${values.parentCompanyId}/${values.parentCompanyName}/${'GuarantorCorporation'}/${'0'}`)
                    .then(res => {
                      if (res && res.code === '00000000') {
                        props.refreshProductDocumentList&&props.refreshProductDocumentList()
                      }
                    }).catch(error => {
                  // 处理异常
                  console.log('更新担保人总公司法人信息发生错误:'+error);
                })
              }
            }
            modal.close();
          }
          _this.$closeLoading()
          tableRefresh();
        })
        // _this.$Modal.confirm({
        //       title: '请确认',
        //       content: '担保人已存在，请确认！',
        //       onOk: () => {
        //         _this.$openLoading('', 2000)
        //
        //       },
        //   onCancel() {
        //   }
        // })
      } else {
        _this.$openLoading('',2000)
        component.saveGuarenteeSingle((errors, values) => {
          if(!errors){
            if (parentCompanyId !== values.parentCompanyId){
              // 删除 法人 总公司（法人担保人）
              if (values.guarantorId !== null && values.custType === "CUST_INFO_COMPANY" && parentCompanyId !== null){
                _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${parentCompanyId}/${parentCompanyName}/${'GuarantorCorporation'}/${'1'}`)
                    .then(res => {
                      if (res && res.code === '00000000') {
                        props.refreshProductDocumentList&&props.refreshProductDocumentList()
                      }
                    }).catch(error => {
                  // 处理异常
                  console.log('删除担保人总公司法人信息发生错误:'+error);
                })
              }
              // 新增 法人 总公司（法人担保人）
              if (values.guarantorId !== null && values.custType === "CUST_INFO_COMPANY" && values.parentCompanyId !== null){
                _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${values.parentCompanyId}/${values.parentCompanyName}/${'GuarantorCorporation'}/${'0'}`)
                    .then(res => {
                      if (res && res.code === '00000000') {
                        props.refreshProductDocumentList&&props.refreshProductDocumentList()
                      }
                    }).catch(error => {
                  // 处理异常
                  console.log('更新担保人总公司法人信息发生错误:'+error);
                })
              }
            }
            modal.close();
          }
          _this.$closeLoading()
          tableRefresh();
        })
      }
    },
    refresh: tableRefresh
  })
}

const findHistory = () =>{
  const rows = insThis.voList.getSelectedRows();
  if (rows.length != 1){
    _this.$Message.warn("请选择一条！");
    return;
  }
  if (rows[0].custType === 'CUST_INFO_PERSON') {
    let custid = []
    custid.push(rows[0].guarantorId)
    let modal = _this.$openModal(<HistCoopProjectInfo custId={custid} close={()=>modal.close()}/>, {
      title: '历史合作项目'
    });
  } else {
    insThis.voList.invoke('getCustIds',{guarantorId:rows[0].guarantorId}).then((res) => {
      let modal = _this.$openModal(<HistCoopProjectInfo custId={res} close={()=>modal.close()}/>, {
        title: '历史合作项目'
      });
    });
  }
}

const deleteGuar = () => {
  const rows = insThis.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: "将要删除担保信息",
    content: "确认删除吗",
    onOk: () => {
      _this.$openLoading()
      for (let i = 0; i < rows.length; i++) {
        // 法人
        if (rows[i].guarantorId !== null && rows[i].custType === "CUST_INFO_COMPANY"){
          _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${rows[i].guarantorId}/${rows[i].guarantorName}/${'CompanyGuarantor'}/${'1'}`)
              .then(res => {
                if (res && res.code === '00000000') {
                  props.refreshProductDocumentList&&props.refreshProductDocumentList()
                }
              }).catch(error => {
            // 处理异常
            console.log('删除担保人法人信息发生错误:'+error);
          })
        }
        // 自然人
        if (rows[i].guarantorId !== null && rows[i].custType === "CUST_INFO_PERSON"){
          _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${rows[i].guarantorId}/${rows[i].guarantorName}/${'NaturalGuarantor'}/${'1'}`)
              .then(res => {
                if (res && res.code === '00000000') {
                  props.refreshProductDocumentList&&props.refreshProductDocumentList()
                }
              }).catch(error => {
            // 处理异常
            console.log('删除担保人自然人信息发生错误:'+error);
          })
        }
        // 法人 总公司（法人担保人）
        if (rows[i].guarantorId !== null && rows[i].custType === "CUST_INFO_COMPANY" && rows[i].parentCompanyId !== null){
          _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${props.param.productId}/${rows[i].parentCompanyId}/${rows[i].parentCompanyName}/${'GuarantorCorporation'}/${'1'}`)
              .then(res => {
                if (res && res.code === '00000000') {
                  props.refreshProductDocumentList&&props.refreshProductDocumentList()
                }
              }).catch(error => {
            // 处理异常
            console.log('删除担保人总公司法人信息发生错误:'+error);
          })
        }
      }
      insThis.voList.deleteRows(rows).then((res) => {
        nextTick(()=>{
          _this.$closeLoading()
          tableRefresh();
          let refreshflag = false;
          rows.forEach(row => {
            if (row.cooperationFrameworkId && row.cooperationFrameworkId !==''){
              refreshflag = true;
            }
          })
          if (refreshflag) props.param.refreshSupInfo();
        })
        
      }).catch(e=>{
        _this.$closeLoading()
        _this.$Message.error("删除失败");
      });
    },
  });
};

const formReady = (voList) =>{
    insThis.voList = voList
  
  if(!state.readOnly){
    insThis.voList.addButton([
      {
      name: '新增',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      onClick: addGuar
    }, {
      name: '修改',
      type: 'primary',
      selectBindTip:'只能选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyGuar
    },{
      name: '删除',
      type: 'primary',
      selectBindTip:'请选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteGuar
    }]);
  }
  const roles = _this.$cache.getUser().roles;
  const arr = ["R0403","R0405","R0406","R0404", "R0402", "R0401", "R0106", "R0602", "R0601", "R0508", "R0507", "R0506", "R0505","R0510","R0511","R0512"]
  let arr1 = [];
  roles.forEach(role => { arr1.push(role.code); })
  if (intersection(arr1,arr)){
    insThis.voList.addButton([{
      name: '历史合作项目',
      type: 'secondary',
      selectBindTip:'请选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: findHistory
    }])
  }

  if (arr1.indexOf('R1401')!=-1) {
    insThis.voList.addButton([{
        name: '刷新担保人风险敞口',
        type: 'primary',
        icon: 'Icon-Btn-Add-2',
        selectBindTip:'请选择一条数据',
        selectBind: rows => isBtnDisabled(rows),
        onClick: refreshAmt
      }])
  }


  insThis.voList.setColumnTemplate("guarantorName",(text, record, index) => {
      return (
        <A onClick={() => openCust(record)}>{text}</A> 
      )
    })
  
}

const refreshAmt = () => {
  const rows = insThis.voList.getSelectedRows();
  if (rows.length != 1){
    _this.$Message.warn("请选择一条！");
    return;
  }
  insThis.voList.invoke('refreshAmt',{id:rows[0].id}).then((res) => {
    insThis.voList.refresh()
  });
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

const openCust = (record)=>{
  if('CUST_INFO_COMPANY'==record.custType){
    _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
      id :record.guarantorId,
      readOnly:true
   })
  }
  if('CUST_INFO_PERSON'==record.custType){
    _this.$flexTabs.open('客户详情','Cust/CustomerMana/Individual/IndividualInfo',{
      id :record.guarantorId,
      readOnly:true
   })
  }
  
}

const choseOne = (rows) => {
  return rows.length != 1;
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}

const saveGuarenteeInformationInfo = (cb) => {
  insThis.voList.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      cb(err, values)
      insThis.voList.refresh()
    }
    
  })
}
const refresh = ()=>{
  insThis.voList.refresh()
}
const setProjAmt = (value,projAmtList) => {
  state.projAmt =value;
  state.projAmtList = projAmtList;
}

const _renderGuarenteeInformationInfo = () => {
  return (
      <DataTable
          dataFormId="credit-GuarenteeInformation"
          noCard
          params={{projManageId:props.param.projManageId,
            taskDefKey:props.param?.workflowTask?.taskDefKey
             }}
          dataReady={dataReady}
          simpleTable={true}
          formReady={formReady}
          reading={state.readOnly}
          selectionType="multiple"
          //enableTotal
          contextPath = {'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveGuarenteeInformationInfo,
  refresh,
  setProjAmt
})
</script>
<style lang='less'>

</style>
