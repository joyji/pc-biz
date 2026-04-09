<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(['contractApplyId', 'contractStage', 'contractId', 'contractOtherInfoRef']);

const _this  = getCurrentInstance().proxy;
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
}

const dataReady = () => {
  // 许可证状态 licenseStatus 无需取得: NoObtained 已取得:Obtained 未取得:UnObtained
  const licenseStatusV = insThis.voList.getValue('licenseStatus');
  // 许可证状态为已取得 才展示 证件编号 licenseNo 许可证批准日 licenseApproveDate 许可证到期日 licenseExpiryDate 许可证收到日期 licenseDate
  insThis.voList.setItemVisible('licenseNo', licenseStatusV === 'Obtained');
  insThis.voList.setItemVisible('licenseApproveDate', licenseStatusV === 'Obtained');
  insThis.voList.setItemVisible('licenseExpiryDate', licenseStatusV === 'Obtained');
  insThis.voList.setItemVisible('licenseDate', licenseStatusV === 'Obtained');
  isShowLicenseStatus();
}

const isShowLicenseStatus = () => {
  // 业务大类为“医疗普惠”时才展示 许可证状态
  const contractOtherInfoVoList = props.contractOtherInfoRef?.value && props.contractOtherInfoRef?.value.insThis.voList;
  const bizDirectionBigV = contractOtherInfoVoList && contractOtherInfoVoList.getValue('bizDirectionBig'); // 业务方向（大类）
  insThis.voList && insThis.voList.setItemVisible('licenseStatus', bizDirectionBigV === '01');
}

const _render = () => {
  return (
    <Fieldset legend="跟踪信息">
      <DetailInfo
        dataFormId="contractledger-ContractFollowInfo"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        params={{ contractApplyId: props.contractApplyId,contractId: props.contractId, contractStage: props.contractStage }}
      />
    </Fieldset>
  )
}

defineExpose({
  isShowLicenseStatus
})
</script>
