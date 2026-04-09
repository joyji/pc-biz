<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import {Fieldset, Message} from "@amix/components";
import {openCustDetailPage} from "@/hooks/useAfterApiHook";
const props = defineProps(['suppAccessId'])
const _this = getCurrentInstance().proxy;
const state = reactive({
  loading:true,
  ProtocalId: ['default']
})

onMounted(()=>{
  _this.$rest.get(`/supp/limit/getSuppCollabs/${props.suppAccessId}`).then(result=>{
    if (result.code === '00000000' && result.data.length > 0) {
      state.ProtocalId = result.data;
    }
    state.loading =false;
  })
})

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '导出',
    onClick: exportData
  }]);
  _this.volist.setColumnTemplate("projNo",(text, record, index) => {
    return (
        <a onClick={() => clickProjName(record)}>{text}</a>
    )
  })
  _this.volist.setColumnTemplate("custName", (text, record, i) => {
    return (
        <div>
          <a onClick={() => openCustDetailPage(_this, record.custId)}>{text}</a>
        </div>
    )
  });
  _this.volist.setColumnTemplate("lesseeName", (text, record, i) => {
    return (
        <div>
          <a onClick={() => openCustDetailPage(_this, record.lesseeId)}>{text}</a>
        </div>
    )
  });
}

const dataReady = (volist) => {
  _this.volist = volist;
  _this.volist.totalFooter(null,["projAmt","projRiskExposure"])

}

const clickProjName=(record)=>{
  _this.$rest.post(`/credit/checkToDetailAuth/${record.projNo}`, {},undefined,'pre').then(res =>{
    if(res && res.data) {
      const workflowTask = {
        // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
        taskDefKey: "manageCreditFlowXXXX"
      };
      _this.$rest.get(`/credit/getProcId/${record.projNo}`, {}, undefined, 'pre').then(res => {
        _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
          projManageId: record.projManageId,
          projNo:record.projNo,
          procId: res,
          workflowTask,
          readOnly: true
        })
      });
    }else{
      _this.$Message.error('您尚未具备查看权限！')
    }
  }).catch(e=>{
    _this.$Message.error(e.message)
  })
}

const exportData = () => {
  _this.volist.exportExcel(true, '协助合作项目信息表' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx');
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  if(state.loading){
    return null;
  }
  return (
    <Fieldset legend="协议合作项目">
      <DataTable
          dataFormId="credit-Sup_Protocal_ProjCreditList"
          params={{ProtocalId: state.ProtocalId}}
          contextPath={"pre"}
          formReady={formReady}
          dataReady={dataReady}
      />
    </Fieldset>
  )
}

</script>
<style lang='less'>

</style>
