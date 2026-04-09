<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const innovaManagerDocRef = ref(null);
const record = props.param.record;

const state = reactive({
    objectGroup: [],
    flag: false
});

onMounted(() => {
    state.flag = true;
})

const getSelectData = () => {
  return innovaManagerDocRef.value.getData();
}

const render = () => {
    return (
        <div>
            {
                state.flag &&
                <CommonDocListItemList
                    ref={innovaManagerDocRef}
                    objectId={props.param.ObjectId}
                    objectType={"InnovaManagerChangeProcess"}
                    readOnly={props.readOnly}
                    record={record}
                    hideHistory={true}
                />
            }
        </div>
    );
}
defineExpose({
  getSelectData
});
</script>