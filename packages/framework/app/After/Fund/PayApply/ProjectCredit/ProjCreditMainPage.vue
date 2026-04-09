<template>
  <component :is="_renderLayout" />
</template>
<script lang="jsx" setup>
import ProjCreditMainPage from '../../../../Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjCreditMainPage.vue';

const props = defineProps(["param", "readOnly"])
const { proxy } = getCurrentInstance()
const _this = proxy
const state = reactive({ projManageId: null })


onMounted(() => {
  const contractId = props.param?.contractId;

  _this.$rest.post(`/fund/payapply/getProjManage/${contractId}`, {}, {}, 'after').then((value) => {
    if (value && value.code === '00000000') {
      state.projManageId = value.data.projManageId;
    } else {
      _this.$Message.error(value.msg);
    }
  }).catch((error) => {
    _this.$Message.error(error.message);
  });

})


const _renderLayout = () => {
  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey: "manageCreditFlowXXXX"
  };


  return (
    <div>
      {state.projManageId &&
        <ProjCreditMainPage param={{ projManageId: state.projManageId, workflowTask: workflowTask,showRisk:false }} readOnly={true} showRisk={false} />
      }
    </div>
  )
}
</script>
<style lang="less"></style>