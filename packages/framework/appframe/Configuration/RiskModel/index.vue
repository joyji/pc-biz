<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>

const props = defineProps(['param'])
const attrs = useAttrs()
const _this = getCurrentInstance().proxy;
_this.childWindow = {};


const formReady = (volist) => {
  _this.volist = volist;
}


const render = () => {
  return <div>
    <DataTable
        dataFormId="product-riskModelList"
        formReady={formReady}
        nospaces
        autoScroll={true}
        pageSize={20}
        contextPath={'prod'}

    />
  </div>;

}

</script>
<style lang='less'>
//@import "./style/index.less";
</style>
