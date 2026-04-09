<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import { Fieldset} from "@amix/components";
import BrandRelatedList from './BrandRelatedList.vue'

const _this = getCurrentInstance().proxy;
const props = defineProps(['groupId']);


const formReady = (voInfo) => {
  _this.voInfo = voInfo;
};

const saveInfo = (cb) => {
  return _this.voInfo.saveData((err, value) => {
    cb && cb(err, value);
  });
}


const render = () => {
  return (
    <div>
      <Fieldset legend={"基本信息"}>
        <DetailInfo
          dataFormId="brand-BrandGroupInfo"
          formReady={formReady}
          params={{groupId : props.groupId}}
          contextPath={'Prod'}
        />
      </Fieldset>
      <BrandRelatedList groupId = {props.groupId}/>
    </div>
  );
};

defineExpose({
  saveInfo
})
</script>

<style lang="less"></style>
