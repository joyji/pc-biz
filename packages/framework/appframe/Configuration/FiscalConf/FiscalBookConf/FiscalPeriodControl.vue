<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscalPeriodItemlList from '../FiscalPeriodCtrl/FiscalPeriodItemlList.vue';

import {Empty, Timeline} from "ant-design-vue";

import dayjs from "dayjs";

const props = defineProps(["bookCode"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  dataSource: [],
  activeYear: null
});
onMounted(() => {
  fetchData();
})

const fetchData = () => {
  const {
    bookCode
  } = props;
  _this.$rest.get(`/configuration/fiscalBook/peroid/${bookCode}`).then(data => {
    const dataArray = [];
    console.log(data);
    data.forEach(item => {
      dataArray.push({
        key: item,
        title: item + '年',
        value: item
      });
      if (item === dayjs().year().toString()) {
        state.activeYear = item;
      }
    });
    console.log('dataArray', dataArray);
    state.dataSource = dataArray;
  });
}
const addYear = () => {
  const {
    bookCode
  } = props;
  const current = dayjs().year();
  _this.$rest.post(`/configuration/fiscalBook/period/add/${bookCode}/${current + 1}`).then(data => {
    if (data == null || Array.isArray(data) && data.length === 0) {
      _this.$Message.info(`${current + 1}年会计期间已经添加`);
    } else {
      _this.$Message.success('添加成功');
      fetchData();
    }
  }).catch(e => {
    _this.$Modal.error({
      title: '错误提示',
      content: e.message
    });
  });
}
const _nodeOnSelect = (selectedKeys, e) => {
  state.activeYear = selectedKeys[0];
}
const setTime = (item) => {
  state.activeYear = item.value;
}

const render = () => {
  const {
    bookCode
  } = props;
  const {
    dataSource,
    activeYear
  } = state;
  return <div class="ro-riscal-period-control">
    <div>
      <Button type='primary' onClick={addYear}>添加年份</Button>
    </div>
    <div style={{
      'display': 'flex',
      'flexDirection': 'row'
    }}>
      <div style={{
        'width': '15%',
        'paddingTop': '10px'
      }}>
        <Timeline>
          {state.dataSource.map(item => {
            return <Timeline.Item color={state.activeYear === item.value ? 'red' : 'blue'}
                                  onClick={() => setTime(item)}>{item.title}</Timeline.Item>;
          })}
        </Timeline>
      </div>
      <div style={{
        'width': '85%'
      }}>
        {activeYear ? <FiscalPeriodItemlList bookCode={bookCode} periodItemYear={activeYear}/> : <Empty/>}

      </div>

    </div>
  </div>;
}

</script>
<style lang='less'>
@import './style/index.less';
</style>
