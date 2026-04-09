<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import { Table, Input, Descriptions} from 'ant-design-vue';
const { TextArea } = Input;

const attrs = useAttrs();

const props = defineProps(["dataSource"])
const _this = getCurrentInstance().proxy;

const state = reactive({
  dataSource: props.dataSource,
  jsonValue: {}
});

const columns = [
  {
    title: '参数名',
    dataIndex: 'name',
    key: 'name' + Math.uuid()
  },
  {
    title: '描述',
    dataIndex: 'description',
    key: 'description' + Math.uuid()
  },
  {
    title: '数据类型',
    dataIndex: 'dataType',
    key: 'dataType' + Math.uuid()
  },
];

const setResult = (jsonValue) => {
  state.jsonValue = jsonValue
}

const render = () => {
  const {parameters, model, collection, map, responseStatus} = state.dataSource;
  return (
      <div style={{display: 'flex'}} key={Math.uuid()}>
        <div style={{width: '40%'}}>
          <Descriptions bordered>
            <Descriptions.Item label="响应类型" span={3}>{model}</Descriptions.Item>
            <Descriptions.Item label="是否Map" span={3}>{map.toString()}</Descriptions.Item>
            <Descriptions.Item label="是否集合" span={3}>{collection.toString()}</Descriptions.Item>
            {/* <Descriptions.Item label="响应类型">{model}</Descriptions.Item> */}
          </Descriptions>
          <Table
              columns={[{
                title: 'code',
                dataIndex: 'code',
                key: 'code' + Math.uuid()
              }, {
                title: 'message',
                dataIndex: 'message',
                key: 'message' + Math.uuid()
              }]}
              dataSource={responseStatus}
              pagination={false}
              bordered
              title={() => <h1>响应状态</h1>}
          />
        </div>
        <div style={{width: '60%'}}>
          {
            !parameters || parameters.length === 0 ? <></> : (
                <Table
                    columns={columns}
                    dataSource={parameters}
                    bordered
                    pagination={false}
                />)
          }

        </div>
        {/* <div style={{ width: '50%' }}>
                    <Card title='输出结果'>
                        <div>
                            {
                                typeof jsonValue === 'object' ?
                                    (
                                        <div style={{height:'200px', overflow:'auto', backgroundColor: 'white'}}>
                                            <ReactJson src={jsonValue} name={null} displayDataTypes={false} collapsed = {1}/>
                                        </div>
                                    )
                                    :
                                    (
                                        <div><TextArea key = {Math.random()} defaultValue = {jsonValue} rows={4} /></div>
                                    )
                            }

                        </div>
                    </Card>
                </div> */}

      </div>

  )

}

</script>
<style lang='less'>

</style>
