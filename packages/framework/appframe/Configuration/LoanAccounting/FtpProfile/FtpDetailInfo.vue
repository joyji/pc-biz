<template>
    <component :is="_render"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy;

const props = defineProps({
    ftpId: String
})

const formReady = (voinfo) => {
    _this.voinfo = voinfo;
}

const save = (cb) => {

    const startDate = _this.voinfo.getValue('startDate');
    const endDate = _this.voinfo.getValue('endDate');
    if (startDate && endDate && startDate > endDate) {
        _this.$Message.error('开始日期（含）不能大于 结束日期（含）');
        return;
    }

    _this.voinfo.saveData((error, res) => {
        cb && cb(error, res)
    });
}

const _render = () => {
    return (
        <DetailInfo 
            dataFormId = 'configuration-FtpConfigDetailInfo'
            params = {{ftpId: props.ftpId || ''}}
            formReady = {formReady}
        />
    )
}

defineExpose({
  save,
})

</script>