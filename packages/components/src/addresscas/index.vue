<template>
    <component :is="_renderAddressCas" />
</template>
<script setup lang="jsx">
import { Cascader } from 'ant-design-vue';

const COMPONENT_NAME = 'RoAddressCas'
defineOptions({
  name: COMPONENT_NAME,
})

const attrs = useAttrs();
let data = reactive([]);
onMounted(() => {
  const _data_ = (function loop(v = []) {
    return v.map((item) => ({ ...item, value: '', label: '', children: loop(item.children) }));
  })(attrs.dataSource);
  data = _data_;
});

const _renderAddressCas = () => {
  return (<Cascader {...attrs} options={data}/>)
}
</script>
