<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractBaseInfo from './ContractBaseInfo';
import PenaltyAdjustBaseInfo from './PenaltyAdjustBaseInfo';
import CurrentPenaltyAdjustList from './CurrentPenaltyAdjustList';
import PenaltyAdjustHistoryList from './PenaltyAdjustHistoryList';
import { readonly } from 'vue';

let _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'readOnly', 'setComment', "taskKey"]);
const state = reactive({});

const formReady = async (voInfo) => {
    _this.voInfo = voInfo;
}
const penaltyAdjustContractBaseInfoRef = ref({});
const penaltyAdjustBaseInfoRef = ref({});


const updatePenaltyAdjustBaseInfo = () => {
    penaltyAdjustBaseInfoRef.value.refresh();
}

const handleSave = (cb) => {
    penaltyAdjustBaseInfoRef.value.handleSave(cb);
}

// 检查当前合同的所有款项都已核销
const checkCapitalScheduleVerificationed = (callback) => {
    penaltyAdjustContractBaseInfoRef.value.checkCapitalScheduleVerificationed(callback);
}

const render = () => {
    return (
        <div>
            <Fieldset legend={"合同基本信息"} showArrow={true} >
                <ContractBaseInfo param={{ applyId: props.param.applyId }}
                    ref={penaltyAdjustContractBaseInfoRef} />
            </Fieldset>
            < Fieldset legend={"减免基本信息"} showArrow={true} >
                <PenaltyAdjustBaseInfo
                    param={{
                        applyId: props.param.applyId,
                        readonly: props.readOnly,
                        taskDefKey: _this.param.workflowTask.taskDefKey
                    }}
                    setComment={props.setComment}
                    ref={penaltyAdjustBaseInfoRef} />
            </Fieldset>
            < Fieldset legend={"本次罚息减免"} showArrow={true} >
                <CurrentPenaltyAdjustList updatePenaltyAdjustBaseInfo={updatePenaltyAdjustBaseInfo}
                    param={{
                        applyId: props.param.applyId,
                        contractId: props.param.contractId,
                        readonly: props.readOnly,
                        taskDefKey: _this.param.workflowTask.taskDefKey
                    }} />
            </Fieldset>
            < Fieldset legend={"罚息减免历史"} showArrow={true} >
                <PenaltyAdjustHistoryList
                    param={{
                        applyId: props.param.applyId,
                        contractId: props.param.contractId,
                        readonly: props.readOnly,
                        taskDefKey: _this.param.workflowTask.taskDefKey
                    }} />
            </Fieldset>
        </div>)
}

defineExpose({
    handleSave,
    checkCapitalScheduleVerificationed
})
</script>