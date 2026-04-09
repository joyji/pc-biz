<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import RoTag from '../tag';

const props = defineProps(["title"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.color = 'red';
_this.color = 'grey';
_this.color = 'mainColor';
_this.color = '#FF9900';
_this.color = '#0FBDA0';
_this.color = 'mainColor';

const state = reactive({
});

switch (props.title) {
  case '冻结中':
  case '冻结':
  case '作废':
  case '否决':
    _this.color = 'red'; //红色
    break;
  case '退回修改':
  case '驳回':
  case '作废':
  case '否决':
  case '失效':
    _this.color = 'grey';//灰色
    break;
  case '待提交':
  case '审批中':
  case '正常':
  case '解冻中':
    _this.color = 'mainColor'; //主色
    break;
  case '部分冻结':
    _this.color = '#FF9900';//黄色
    break;
  case '审批完成':
    _this.color = '#0FBDA0';//绿色
    break;
  default:
    _this.color = 'mainColor';
    break;
}


const render = ()=> {
  return <RoTag color={_this.color}>
    { _this.$slots.default && _this.$slots.default() }
  </RoTag>;
}

</script>
<style lang='less'>

</style>
