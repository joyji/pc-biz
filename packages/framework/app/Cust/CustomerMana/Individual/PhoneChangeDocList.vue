<script lang="jsx" setup>
    import {DataTable} from "@amix/components";
    import CommonDocListItemList from '@/../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
    

    let _this  = getCurrentInstance().proxy
    const props = defineProps({
        param: Object,
        readOnly: Boolean
    })

    const render = () => {
        console.log(props, 'props')
        return (
            <CommonDocListItemList
                objectId={props.param.applyId}
                objectType={"PhoneChange"}
                // objectGroup={state.objectGroup}
                readOnly={props.readOnly}
                hideHistory='1'
            />
        )
    }

</script>

<template>
    <component :is='render'></component>
</template>

<style scoped lang="less">

</style>