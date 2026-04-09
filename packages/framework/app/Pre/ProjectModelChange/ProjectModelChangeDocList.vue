<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const projectModelChangeDocRef = ref(null);
const record = props.param.record;

const state = reactive({
    objectGroup: [],
    flag: false
});

onMounted(() => {
    state.flag = true;
})

const getSelectData = () => {
  return projectModelChangeDocRef.value.getData();
}

const render = () => {
    return (
        <div>
            {
                state.flag &&
                <CommonDocListItemList
                    ref={projectModelChangeDocRef}
                    objectId={props.param.ObjectId}
                    objectType={"ProjectModelChangeProcess"}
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