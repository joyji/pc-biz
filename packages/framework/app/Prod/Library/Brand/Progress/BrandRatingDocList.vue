<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import CommonDocListItemList from "../../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

const props = defineProps(['param', "readOnly"])
const _this = getCurrentInstance().proxy;

const state = reactive({
  objectGroup:[],
  flag:false
});

onMounted(() => {
  state.flag = true;
})

const render = () => {
  return (
      <div>
        {state.flag &&
          <CommonDocListItemList
              objectId={props.param.ratingRecordId}
              objectType={"BrandRating"}
              hideHistory={true}
              objectGroup={state.objectGroup}
              readOnly={props.readOnly}
          />
        }
      </div>
  );
}

</script>
<style lang='less'>

</style>
