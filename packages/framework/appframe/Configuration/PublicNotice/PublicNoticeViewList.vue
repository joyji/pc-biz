<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import PublicNoticeView from './PublicNoticeView.vue'
const _this = getCurrentInstance().proxy;
const props = defineProps({});
const state = reactive({});
const openAnnounceInfo = (record) => {
  console.log(record);
  record.isRead='Y';
  _this.volist.invoke('saveData',record).then(()=>{
    _this.noticeModal = _this.$openModal(<PublicNoticeView record={record} close={() => _this.noticeModal.close()}/>, {
      title: '公告详情',
      width: '480px'
    })
  })
}
const formReady = (volist) => {
  _this.volist=volist
  volist.setColumnTemplate('noticeTitle', (text, record, index, element) => {
    return (
        <>{record.importance === 'Y' && <Tag color={'#f50'}>重要</Tag>}{record.topping === 'Y' &&
            <Tag color={'orange'}>置顶</Tag>}<Button type={'link'} onClick={() => {
          openAnnounceInfo(record)
        }}>
          {text}
        </Button></>
    )
  });
}
const render=()=>{
    return(
        <DataTable
                dataFormId="common-PublicNoticeList"
                formReady={formReady}
                autoScroll={true}
                pageSize={20}
                // selectionType="multiple"
            />
    )
}
</script>
<style lang='less'>

</style>
