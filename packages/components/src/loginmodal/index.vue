<template>
    <component :is='_renderLoginModal'/>
</template>

<script setup lang="jsx">
import { Notify } from '..'
const { layoutSize, OpenLoginModalTime } = inject('GLOBAL_CONFIG', {})

const COMPONENT_NAME = 'RoLoginModal'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  notityData: Array,
  openDetail: Function,
  getAllMessages: Function,
  openReadedMsg: Function
})
const { proxy } = getCurrentInstance()
const _this = proxy
const notityData = props.notityData

onMounted(() => {
  openNotify('bottomRight', notityData)
})

watch(
  () => props.notityData,
  (newNotityData, oldNotityData) => {
    if (newNotityData !== oldNotityData) {
      Notify.destroy()
      openNotify('bottomRight', newNotityData)
    }
  }
)

const handleDetailInfo = (e, item) => {
  const delId = []
  delId.push(item.id)
  e.stopPropagation()
  props.openDetail && props.openDetail(item.title, item.linkUrl, item.linkUrlParam)
  delectReaded(delId) // 删除消息中心的数据
}

const delectReaded = (selectId) => {
  _this.$rest.post('/common/message/readClickedMessages', { receiverIds: selectId }).then(ret => {
    ret && props.getAllMessages()
  })
}

const handleAllMsg = (e) => {
  e.stopPropagation()
  props.openReadedMsg && props.openReadedMsg(true)
  Notify.destroy()
}

const openNotify = (placement, notityData) => {
  Notify.open({
    message: <div class='notifiTitle'><span>消息通知</span><span class='infoLength'>{notityData.length > 99 ? '99+' : notityData.length}</span></div>,
    duration: OpenLoginModalTime ? OpenLoginModalTime : 6,
    style: { width: '250px', height: '250px', overflow: 'hidden' },
    description:
        <div class={'ro-notity'}>
          <div class={'ro-notity-limitDataBox'}>
            <div class={'ro-notity-allData'}>
              {notityData.map(item => {
                return (
                  <div key={item.messageId} class={'ro-notity-allData-itemBox'} onClick={(e) => handleDetailInfo(e, item)}>
                    <div class={'ro-notity-allData-itemBox-titleBox'}>
                      <span class="title">{item.title}</span>
                    </div>
                    <span class={'ro-notity-allData-itemBox-cont'}>{item.content}</span>
                  </div>
                )
              })}
            </div>
          </div>
          <div class='seeMore' onClick={handleAllMsg}>
            查看更多
          </div>
        </div>,
    placement
  })
}
const _renderLoginModal = () => {
  return (
      <div/>
  )
}

</script>

<style lang="less">
 @import url('./style/index.less');
</style>
