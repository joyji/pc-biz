<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import FiscalBookInfo from './FiscalBookInfo'
import FiscBookEntryList from './FiscBookEntryList';
import FiscalPeriodControl from './FiscalPeriodControl';

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const {
  bookCode,
  bookStatus
} = props.param;

_this.tabsOptions = [
  {
    tab: langData.base.appframe.configuration.basicInformation,
    key: 'fiscalBookInfo',
    content: <FiscalBookInfo bookCode={bookCode} bookStatus={bookStatus} {...props}/>
  },
  {
    tab: langData.base.appframe.configuration.courseDetail,
    key: 'fiscVoucher',
    content: <FiscBookEntryList ref={instance => _this.FiscBookEntryList = instance} bookCode={bookCode}
                                bookStatus={bookStatus} {...props}/>
  },
  {
    tab: '会计期间控制',
    key: 'periodControl',
    content: <FiscalPeriodControl bookCode={bookCode}/>
  }
]

const state = reactive({});
onMounted(() => {
})

const onChange = () => {
  _this.FiscBookEntryList && _this.FiscBookEntryList.instance.tableRefresh();
}

const render = () => {
  return <div>
    <Row>
      <Col span={24}>
        <Tabs onTabsChange={onChange} type='line' style={{
          color: '#9fa1a3'
        }} options={_this.tabsOptions}/>
      </Col>
    </Row>
  </div>;
}

</script>
<style lang='less'>

</style>
