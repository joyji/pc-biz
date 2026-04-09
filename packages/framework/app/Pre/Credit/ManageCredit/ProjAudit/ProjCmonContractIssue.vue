<template>
  <component :is='_renderProjCmonContractIssue'></component>
</template>

<script setup lang="jsx">
import DirectLeaseFormalBackProj from '../../../../Mid/Contract/Issue/DirectLeaseFormalBackProj.vue'
import BackEquipmentProj from '../../../../Mid/Contract/Issue/BackEquipmentProj.vue'


let _this  = getCurrentInstance().proxy;
const props = defineProps(["param"])

const state = reactive({
  bizType: props.param.bizType,
  projManageId: props.param.projManageId,
  projNo: props.param.projNo,
  equipmentCount: props.param.equipmentCount,
});

/**
 * 合同出具
 */
const issuance = () => {
  // （1）选择项目弹框-直租及形回
  // 有形动产内贸直租/有形动产外贸直租/不动产直租/有形动产形回/有形动产形回-有票/有形动产形回-无票
  // DIRECT_LEASE_MOV_EXT	直租（有形动产）-外贸
  // DIRECT_LEASE_IMMOV	直租（不动产）
  // DIRECT_LEASE_MOV_DOM	直租（有形动产）-内贸
  // FORMAL_BACK_LEASE_INVOICE	形回（有形动产）-有票
  // FORMAL_BACK_LEASE_NON_INVOICE	形回（有形动产）-无票
  if (["DIRECT_LEASE_MOV_DOM", "DIRECT_LEASE_MOV_EXT", "DIRECT_LEASE_IMMOV", "FORMAL_BACK_LEASE_INVOICE", "FORMAL_BACK_LEASE_NON_INVOICE"].includes(state.bizType)) {
    return <DirectLeaseFormalBackProj ref={instance => _this.directLeaseFormalBackProj = instance} param={{projManageId: state.projManageId, projNo: state.projNo}}/>
  } else if (["BACK_LEASE_MOV", "BACK_LEASE_IMMOV", "BACK_OF_NEW_LEASE_MOV"].includes(state.bizType)) {
    // 新品回/有形动产回租/不动产回租
    // BACK_LEASE_IMMOV	回租（不动产）
    // BACK_LEASE_MOV	回租（有形动产）
    // BACK_OF_NEW_LEASE_MOV	新品回（有形动产）
    if (state.equipmentCount > 0) {
      // hasEquipment 有租赁物，0 无，1有
      // （2）选择项目弹框-纯回-有租赁物
      return <BackEquipmentProj ref={instance => _this.backEquipmentProj = instance} param={{projManageId: state.projManageId}}/>
    } else if (row.equipmentCount === 0 || row.equipmentCount == null) {
      // （3）选择项目弹框-纯回-无租赁物
      return <BackEquipmentProj ref={instance => _this.backEquipmentProj = instance} param={{projManageId: state.projManageId, noEquipment: true}}/>
    }
  } else {
    _this.$Message.error("未知项目业务类型");
  }
}

/**
 * 合同出具发起
 */
const confirm = () => {
  if(["DIRECT_LEASE_MOV_DOM", "DIRECT_LEASE_MOV_EXT", "DIRECT_LEASE_IMMOV", "FORMAL_BACK_LEASE_INVOICE", "FORMAL_BACK_LEASE_NON_INVOICE"].includes(state.bizType)) {
    _this.directLeaseFormalBackProj.openContractIssuanceProcess()
  } else if (["BACK_LEASE_MOV", "BACK_LEASE_IMMOV", "BACK_OF_NEW_LEASE_MOV"].includes(state.bizType)) {
    _this.backEquipmentProj.openContractIssuanceProcess()
  } else {
    _this.$Message.error("未知项目业务类型");
  }
}

const _renderProjCmonContractIssue = () => {
  return<>
    <Button onClick={confirm()}>确定</Button>
    {issuance()}
  </>
}
</script>
<style lang="less">

</style>
