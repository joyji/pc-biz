<!--
 * @Author: rhuang
 * @Date: 2022-05-17 09:12:39
 * @LastEditTime: 2023-12-08 10:27:47
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {cache} from '@amix/tools'
import {getImageUrl} from '../../../../build/utils'


let _this  = getCurrentInstance().proxy
const props = defineProps({})
const state = reactive({
  dataFormCombiner: null,
  rotate: ''
})
_this.showLoadMore = 'none'
_this.pageSize = 10
_this.operationFunction = {
  code: 'noticeTitle',
  cb: (text, record) => {
    return (
        <div>
          <a onClick={() => publicNoticeInfo(record)}>{text}</a>
          <img src={getImageUrl('../../../../public/icon/homepage/IconMessageWarning.svg')}
               style={{display: record.importance === 'Y' ? 'undefined' : 'none', margin: '0px 0px 0px 2px'}}/>
          <img src={getImageUrl('../../../../public/icon/homepage/IconMessageNew.svg')}
               style={{display: record.isRead !== 'Y' ? 'undefined' : 'none', margin: '0px 0px 0px 2px'}}/>
          <img src={getImageUrl('../../../../public/icon/homepage/IconMessageTopping.svg')}
               style={{display: record.isPermanent === 'Y' ? 'undefined' : 'none', margin: '0px 0px 0px 2px'}}/>
        </div>
    )
  }
}
const formReady = (voList) => {
  _this.voList = voList

  _this.voList.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb)
}

const publicNoticeInfo = (record) => {
  const userId = cache.getUser().id
  _this.$rest.post(`/common/NoticeController/readPublicNotice/${record.publicNoticeId}/${userId}`)
      .then(() => {
        if (record.noticeType === 'Word') {
          _this.$flexTabs.open(`【${record.noticeTitle}】公告详情`, 'Lease/Configuration/PublicNotice/PublicNoticeWordShow', {
            publicNoticeId: record.publicNoticeId,
            status: record.status
          })
        } else {
          _this.$flexTabs.open(`【${record.noticeTitle}】公告预览`, 'Lease/Configuration/PublicNotice/PublicNoticeFileShow', {
            noticeFileid: record.noticeFileid
          })
        }
        refresh()
      })
}

const refresh = () => {
  _this.voList.refresh()
}

const render = () => {
  return (
      <div class="pubNotice-container">
        <div class="pubNotice-container-layout">
          <div style={{
            marginLeft: '30px',
            fontFamily: 'sans-serif',
            fontWeight: 700,
            fontSize: '18px',
            color: 'rgba(0, 0, 0, 0.85)'
          }}>公司公告
          </div>
          <div class={`pubNotice-container-layout-icon pubNotice-container-layout-${state.rotate}`}>
            <Icon onClick={refresh} type="fa-refresh"/>
          </div>
        </div>
        {/* <Divider class="pubNotice-container-divider"/> */}
        <Spin spinning={!!state.rotate}>
          <div class="pubNotice-container-body">
            {/* {rotate ? null :  */}
            <DataTable
                formReady={formReady}
                dataFormId="common-PublicNoticeList"
                params={{userId: cache.getUser().id}}
                operationFunction={_this.operationFunction}
                showQuickJumper={false}
                showSizeChanger={false}
                pageSize={5}
            />
          </div>
        </Spin>
      </div>
  )
}
</script>
<style lang='less'>
@import url('./style/index.less');
</style>
