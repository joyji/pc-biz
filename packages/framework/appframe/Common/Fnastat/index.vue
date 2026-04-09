<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FnastatSheet from './FnastatSheet';

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;

_this.bookId = props.param.bookId;
_this.fnastatBook = [];

const state = reactive({
  tabsOptions: []
});
onMounted(() => {
  _this.$rest.get('/common/Fnastat/getBook?bookId=' + _this.bookId).then(data => {
    _this.fnastatBook = data.fnastats;
    // 取出tab
    _this.fnastatBook.forEach(fnastat => {
      const tab = {
        tab: fnastat.name,
        key: fnastat.unifiedCode,
        content: <FnastatSheet fnastat={fnastat}/>
      };
      state.tabsOptions.push(tab);
    });
  });
})


const render = () => {
  if (!state.tabsOptions.length > 0) {
    return null;
  }
  return <div>
    <Row>
      <Col span={24}>
        <Tabs options={state.tabsOptions}/>
      </Col>
    </Row>
  </div>;
}

</script>
<style lang='less'>
@import './style.css';
</style>
