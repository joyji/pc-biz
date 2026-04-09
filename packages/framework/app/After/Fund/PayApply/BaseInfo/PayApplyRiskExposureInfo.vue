<template>
    <component :is='_renderRiskExposureInfo'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

import HistCoopProjectInfo from '../../../../Public/Common/HistCoopProjectInfo.vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps(["payId", "contractId", "readOnly", "getCustIdAndActualControllerId"])

const state = reactive({})

const dataReady = (voInfo) => {
    _this.voInfo = voInfo
}

const formReady = (voInfo) => {
    _this.voInfo = voInfo
}

const findHistory = () => {
    const custId = props.getCustIdAndActualControllerId && props.getCustIdAndActualControllerId();
    let modal = _this.$openModal(<HistCoopProjectInfo custId={custId} close={()=>modal.close()}/>, {
        title: '历史合作项目'
    });
}

const refreshRisk = () => {
    _this.$rest.post(`/fund/payapply/risk/refresh/${props.contractId}/${props.payId}`, {}, null, 'after').then(res => {
        _this.voInfo.refresh();
        _this.$Message.success('刷新成功！');
    }).catch(error => {
        _this.$Message.error(error.message || '刷新失败');
    })
}


const _renderRiskExposureInfo = () => {
    return (
        <div>
            {/* <div style={{ display: !props.readOnly ? 'flex' : 'none', justifyContent: 'flex-end', alignItems: 'center' }}> */}
            <div style={{ justifyContent: 'flex-end', alignItems: 'center' }}>
                <Button onClick={findHistory} type='thirdly' icon={'gy-opportunity'}>{'历史合作项目'}</Button> &nbsp;
                <Button onClick={refreshRisk} type='thirdly' icon={'gy-refresh-2svg'}>{'刷新风险敞口'}</Button>
            </div>
            <DetailInfo
                dataFormId="payapply-PayApplyRiskExposureInfo"
                dataReady={dataReady}
                formReady={formReady}
                params={{
                    payId: props.payId,
                }}
                contextPath="after"
                reading={true}
            />
        </div>
    )
}
defineExpose({
    // 暴露方法供父组件调用
})
</script>
<style lang='less'></style>