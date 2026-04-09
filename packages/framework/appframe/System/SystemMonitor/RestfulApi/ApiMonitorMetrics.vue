<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {Button, Descriptions, List} from 'ant-design-vue';

const props = defineProps(["data", "uuid"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  dataSource: [],
  loading: false,
  initLoading: true,
  curPage: 1
});

onBeforeMount(() => {
  _this.$rest.get('/restful/api/health', {
    page: 1,
    pageSize: 5
  }).then(data => {
    state.dataSource = data;
    state.initLoading = false;
  }).catch(e => {
    _this.$Modal.error({
      title: '获取数据失败',
      content: e.message
    });
  });
})

const onLoadMore = () => {
  state.loading = true;
  const {
    curPage,
    dataSource
  } = state;
  _this.$rest.get('/restful/api/health', {
    page: curPage + 1,
    pageSize: 5
  }).then(data => {
    state.dataSource = dataSource.concat(data);
    state.curPage = curPage + 1;
    state.loading = false;
  }).catch(e => {
    _this.$Modal.error({
      title: '获取数据失败',
      content: e.message
    });
  });
}
const render = () => {
  const {
    dataSource,
    initLoading,
    loading
  } = state;
  const loadMore = !initLoading && !state.loading ? <div style={{
    textAlign: 'center',
    marginTop: 12,
    height: 32,
    lineHeight: '32px'
  }}>
    <Button onClick={onLoadMore}>loading more</Button>
  </div> : null;
  return <List
      itemLayout="vertical"
      loading={state.initLoading}
      loadMore={loadMore}
      size="large"
      pagination={false}
      dataSource={state.dataSource}
      renderItem={({item, index}) =>
          <List.Item
              key={item.title} actions={[]}
              extra={
                <MyHistogram
                    uuid={item.methodSignature}
                    data={item.distributedTime}
                    width={500}
                />
              }
          >
            <List.Item.Meta
                // avatar={<Avatar src={item.avatar} />}
                title={item.methodSignature} description={item.urlPatterns?.toString?.()}/>
            <Descriptions>
              <Descriptions.Item label="平均处理时间(ms)">{item.avgTime}</Descriptions.Item>
              <Descriptions.Item label="最短处理时间(ms)">{item.minTime}</Descriptions.Item>
              <Descriptions.Item label="最长处理时间(ms)">{item.maxTime}</Descriptions.Item>
              <Descriptions.Item label="当前正在访问用户数">{item.visitingCount}</Descriptions.Item>
              <Descriptions.Item label="最大并发用户数">{item.maxVisited}</Descriptions.Item>
              <Descriptions.Item label="被请求总数">{item.totalRequest}</Descriptions.Item>
              <Descriptions.Item label="tp50(ms)">{item.tp50}</Descriptions.Item>
              <Descriptions.Item label="tp90(ms)">{item.tp90}</Descriptions.Item>
              <Descriptions.Item label="tp99(ms)">{item.tp99}</Descriptions.Item>
              <Descriptions.Item label="tp999(ms)">{item.tp999}</Descriptions.Item>
            </Descriptions>
          </List.Item>}/>;
}

// const render = () => {
//   return <div id={_this.uuidThis} style={{
//     width: '500px',
//     height: '180px'
//   }}></div>;
// }

</script>
<style lang='less'>

</style>
