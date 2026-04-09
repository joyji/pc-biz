<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {Table} from 'ant-design-vue';
import DataValue from './DataValue';

const attrs = useAttrs();

const props = defineProps(["dataSource"])
const _this = getCurrentInstance().proxy;

const state = reactive({});

const _handlerOnChange = (record, value) => {
  record.value = value;
}

const columns = [
  {
    title: '参数名',
    dataIndex: 'name',
    key: 'name'
  }, {
    title: 'value',
    dataIndex: 'value',
    key: 'value',
    render: (text, record) => {
      return <DataValue record={record} onChange={_handlerOnChange}/>;
    }
  }, {
    title: '描述',
    dataIndex: 'description',
    key: 'description'
  }, {
    title: '数据类型',
    dataIndex: 'dataType',
    key: 'dataType'
  }, {
    title: '参数类型',
    dataIndex: 'parameterType',
    key: 'parameterType'
  }
];

const render = () => {
  const {
    dataSource
  } = props;
  /**  列定义 */
  return <div>
    <Table
        style={{padding: 0}}
        columns={columns}
        dataSource={dataSource}
        bordered
        pagination={false}
    />
  </div>;
}

</script>
<style lang='less'>

</style>
