<!-- 客户手机号变更基本信息页面 -->
<script lang="jsx" setup>

    import {DetailInfo} from "@amix/components"
    

    let _this  = getCurrentInstance().proxy
    const props = defineProps({
        param: Object,
        readOnly: Boolean
    })

    const formReady = (voinfo) => {
        _this.voinfo = voinfo;
    }

    const getBasicData = () => {
        return _this.voinfo.getData();
    }

    const save = (cb) => {
        return _this.voinfo.saveData(cb);
    }

    const _render = () => {
        return (
            <DetailInfo
                dataFormId="cust-PhoneChangeBasicInfo"
                formReady={formReady}
                params= {{applyId: props.param.applyId}}
                reading={props.readOnly}
                contextPath={'cust'}
            />
        )
    }

    defineExpose({getBasicData, save})

</script>

<template>
    <component :is='_render'></component>
</template>

<style scoped lang="less">

</style>