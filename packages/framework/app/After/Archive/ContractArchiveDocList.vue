<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['record','archiveApplyId', "readOnly", "taskDefKey","getName"])
const record = props.record;

const _this = getCurrentInstance().proxy;


const state = reactive({
  objectGroup: [],
  flag: false
});

onMounted(() => {
  const object1 = {objectType: "TEST_OBJECT_TYPE", objectId: "0001"};
  const object2 = {objectType: "TEST_OBJECT_TYPE", objectId: "0002"};
  const object3 = {objectType: "TEST_OBJECT_TYPE", objectId: "0003"};
  state.objectGroup = [object1, object2, object3];
  state.flag = true;
})

const render = () => {
  return (
      <div>
        <CommonDocListItemList
            objectId={props.archiveApplyId}
            objectType={"ContractArchiveDocList"}
            hideHistory={true}
            record={record}
            readOnly={props.readOnly}
            downloadName={props.getName}
        />

      </div>
  );
}

</script>
<style lang='less'>

</style>
