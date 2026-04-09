<template>
  <component :is="_renderSearchItemList"/>
</template>
<script setup lang="jsx">
  import { Transfer } from 'ant-design-vue';
  const props = defineProps({
    filtersData: {
      type: Array,
      default: () => []
    },
    mockData: {
      type: Array,
      default: () => []
    }
  })
  const dataSource = ref([]);
  const targetKeys = ref(props.filtersData.map((item) => item.code));
  const selectedKeys = ref([]);

  const onChange = (nextTargetKeys, direction, moveKeys) => {
      targetKeys.value = nextTargetKeys;
  };
  const onSelectChange = (sourceSelectedKeys, targetSelectedKeys) => {
      selectedKeys.value = [...sourceSelectedKeys, ...targetSelectedKeys];
  };
  const onScroll = (direction, e) => {
      // 执行滚动操作的逻辑
  };

  props.mockData.forEach((item) => {
      dataSource.value.push({ key: item.code, title: item.name });
  });


  const _renderSearchItemList = () => {
    return <Transfer
        dataSource={dataSource.value}
        titles={['可选', '已选']}
        targetKeys={targetKeys.value}
        selectedKeys={selectedKeys.value}
        onChange={onChange}
        onSelectChange={onSelectChange}
        onScroll={onScroll}
        render={(item) => item.title}
      />
  }
</script>
<style lang="less">

</style>

