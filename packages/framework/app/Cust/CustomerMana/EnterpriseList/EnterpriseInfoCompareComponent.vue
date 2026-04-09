<script lang="jsx" setup>

import EnterpriseInfoCompare from "./EnterpriseInfoCompare.vue";


import { reactive } from "vue";
let _this  = getCurrentInstance().proxy;
const props = defineProps(["param", "readOnly"])

_this.compareId = Math.uuid()
const state = reactive({
    ready:false,
})
const enterpriseInfoCompareL = ref()
const enterpriseInfoCompareR = ref()

const invoiceInfoChangeCallback = (invoiceInfoChange) => {
        enterpriseInfoCompareL && enterpriseInfoCompareL.value.hideItem(invoiceInfoChange);
}

const refresh = () => {
    enterpriseInfoCompareR && enterpriseInfoCompareR.value.refresh()
}
const _render = () => {
    return (
        <div>
            <Row class="ro-diff-container">
                <Col span={12} class={'colLeft'}>
                    <div className="ro-diff-title">变更前
                    </div>
                    <EnterpriseInfoCompare
                        dataReady={() => state.ready = true}
                        custId={props.param.custId}
                        applyId={props.param.applyId}
                        readOnly={true}
                        compareL={true}
                        compareId={_this.compareId}
                        ref={enterpriseInfoCompareL}
                    />
                </Col>
                <Col span={12} class={'colRight'}>
                    <div className="ro-diff-title">变更后</div>
                    {state.ready &&
                        <EnterpriseInfoCompare
                            applyId={props.param.applyId}
                            readOnly={true}
                            compareR={true}
                            invoiceInfoChangeCallback={invoiceInfoChangeCallback}
                            compareId={_this.compareId}
                            showDiff={true}
                            ref={enterpriseInfoCompareR}
                        />}
                </Col>
            </Row>

        </div>
    )
}

defineExpose({refresh})

</script>

<template>
    <component :is="_render" />
</template>

<style lang="less"></style>