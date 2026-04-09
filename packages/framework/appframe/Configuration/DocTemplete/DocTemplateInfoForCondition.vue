<script lang="jsx" setup>

    

    let _this  = getCurrentInstance().proxy;

    const props = defineProps({
        templateId: String
    })

    const _render = () => {
        return (
            <DetailInfo
                dataFormId = 'configuration-ContractTemplateInfoForCondition'
                formReady = {formReady}
                params={{templateId: props.templateId}}
            />
        )
    }

    const formReady = (voinfo) => {
        _this.voinfo = voinfo;

    }


    const save = (cb) => {
        console.log(_this.voinfo.getData())
        _this.voinfo.saveData((err, data) => {
            cb && cb(err, data);
        })
    }
    defineExpose({
        save
    })
</script>

<template>
  <component :is="_render"/>
</template>

<style scoped lang="less">

</style>