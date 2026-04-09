<script lang="jsx" setup>

    import {DetailInfo, Fieldset} from "@amix/components"
    
    import CustPhoneChangeBasicInfo from "./CustPhoneChangeBasicInfo.vue";
    import CustPhoneChangeContractList from "./CustPhoneChangeContractList.vue";

    let _this  = getCurrentInstance().proxy
    const baseInfoRef = ref()
    const contractListRef = ref()

    const props = defineProps({
        param: Object,
        readOnly:  Boolean
    })


    const handleSave = (cb) => {
        baseInfoRef && baseInfoRef.value.save(cb)
    }

    const getBasicData = () => {
        return baseInfoRef && baseInfoRef.value.getBasicData();
    }

    const getContractList = () => {
        return contractListRef && contractListRef.value.getData();
    }

    const _render = () => {
        return (
            <div>
                <Fieldset legend="基本信息">
                    <CustPhoneChangeBasicInfo readOnly = {props.readOnly} param={props.param} ref={baseInfoRef}/>
                </Fieldset>

                <Fieldset legend="合同信息">
                    <CustPhoneChangeContractList readOnly = {props.readOnly} param={props.param} basicInfoRef={baseInfoRef.value} ref = {contractListRef}/>
                </Fieldset>
            </div>
        )
    }

    defineExpose({handleSave, getBasicData, getContractList})

</script>

<template>
    <component :is='_render'></component>
</template>

<style scoped lang="less">

</style>