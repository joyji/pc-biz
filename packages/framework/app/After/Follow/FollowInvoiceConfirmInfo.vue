<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';
import { cache } from "@amix/tools";
import {onUnmounted} from "vue";// 引入

const props = defineProps({
  contractId: String,
  followId: String,
  contractApplyId: String,
  taskDefKey: String,
  getConfirmVisible:Function,
  readOnly: Boolean,
})
const _this = getCurrentInstance().proxy;

let insThis = {};

const user = cache.getUser();

// 清理
onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
});

const formReady = (voinfo) => {
  insThis.voinfo = voinfo
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;

  if (props.readOnly || props.taskDefKey === 'FollowMattersFlow_03-1') {
    insThis.voinfo.setValueReadonly('invoiceConfirmResult',true);
  }
  setSomeColumsVisiable();
}

const setSomeColumsVisiable = async () => {
  insThis.voinfo.setItemVisible('invoiceConfirmResult',props.getConfirmVisible&&props.getConfirmVisible());
  insThis.voinfo.setItemRequired('invoiceConfirmResult', props.getConfirmVisible&&props.getConfirmVisible());

  const userRoles = user.roles.map(role => role.code);

  const taskDefKeyList = ['FollowMattersFlow_01', 'FollowMattersFlow_03', 'FollowMattersFlow_03-1'];
  // 商务角色
  const businessRoleList = ['R0510', 'R0511', 'R0512'];

  const diffInvoiceAmtRes = await _this.$rest.get(`/follow/getDiffInvoiceAmt/${props.followId}/${props.contractApplyId}/${props.contractId}`,{}, null, 'after');
  let diffInvoiceAmt = 0;
  if (diffInvoiceAmtRes?.code === '00000000') {
    diffInvoiceAmt = diffInvoiceAmtRes.data;
  }

  if (taskDefKeyList.includes(props.taskDefKey) && diffInvoiceAmt > 0) {

    const ifBusiness = userRoles.filter(role => businessRoleList.includes(role)).length > 0;
    if (props.taskDefKey !== 'FollowMattersFlow_01' || (props.taskDefKey === 'FollowMattersFlow_01' && ifBusiness)) {
      insThis.voinfo.setItemVisible('notAllObtainedReason', true);
      insThis.voinfo.setItemRequired('notAllObtainedReason', true);
    } else {
      insThis.voinfo.setItemVisible('notAllObtainedReason', false);
      insThis.voinfo.setItemRequired('notAllObtainedReason', false);
    }
  } else {
    insThis.voinfo.setItemVisible('notAllObtainedReason', false);
    insThis.voinfo.setItemRequired('notAllObtainedReason', false);
  }
}

const saveData = (cb) => {
  return insThis.voinfo.saveData(null, {
    contractId: props.contractId,
  })
}
const saveWithoutValidate = (cb) => {
  return insThis.voinfo.saveWithoutValidate(null, {
    contractId: props.contractId,
  });
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="follow-FollowInvoiceConfirmInfo"
        dataReady={dataReady}
        formReady={formReady}
        saveMessageEnable={false}
        reading={props.readOnly}
        contextPath="after"
        params={{
          contractId: props.contractId,
          followId: props.followId
        }}
    />
  </div>;
}
defineExpose(({
  saveData,
  saveWithoutValidate,
  setSomeColumsVisiable
}))
</script>
<style lang='less'>

</style>
