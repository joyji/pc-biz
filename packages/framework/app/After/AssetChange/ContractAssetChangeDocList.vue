<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const record = props.param.record;
const _this = getCurrentInstance().proxy;
const simpleDocListItemRef = ref();
const state = reactive({
    objectGroup: [],
    flag: false
});

onMounted(() => {
    state.flag = true;
})

const refresh = () => {
    simpleDocListItemRef.value && simpleDocListItemRef.value.refresh()
}

// 自定义显示属性
const custShowProps = ()=>{
  let flag = props.param.workflowTask.taskDefKey === 'ContractAssetChange14' 
  || props.param.workflowTask.taskDefKey === 'ContractAssetChange16' 
  || props.param.workflowTask.taskDefKey === 'ContractAssetChange17';
  return [{
    itemCode:'LeaseElements',
    allowUpload: flag,
    allowDelete: flag
  },{
    itemCode:'PledgeElements',
    allowUpload: false,
    allowDelete: false
  }]
}

const render = () => {
    return (
        <div>
            {
                state.flag &&
                <CommonDocListItemList
                    objectId={props.param.businessId}
                    ref={simpleDocListItemRef}
                    custShowProps={custShowProps}
                    objectType={"ContractAssetChangeProcess"}
                    readOnly={props.readOnly}
                    record={record}
                    hideHistory={true}
                />
            }
        </div>
    );
}
defineExpose({
  refresh,
})
</script>
<style lang='less'></style>