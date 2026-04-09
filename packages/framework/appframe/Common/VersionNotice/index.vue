<!--
 * @Author: xhan4
 * @Date: 2022-05-16 10:22:44
 * @LastEditTime: 2022-08-03 17:02:34
 * @LastEditors: xhan4
 * @Description: VersionNotice
-->
<template>
  <component :is='_renderVersionNotice'></component>
</template>

<script lang="jsx" setup>
import dayjs from 'dayjs'


let _this  = getCurrentInstance().proxy

const state = reactive({
  dataSource: '',
  loading: true
})
onMounted(() => {
  getDataSource()
})

const getDataSource = () => {
  _this.$rest.get('/common/version/latest/').then(ret => {
    state.dataSource = ret
    state.loading = false
  })
}

const renderContentList = (value) => {
  return (
      value && value.length > 0
          ? value.map(item => {
            return (
                <div key={item.versionChangeId} class='versionnotice-container-body-list'>
                  <span>[{item.changeCategory}]</span><span>{item.changeContent}</span>
                </div>
            )
          })
          : null
  )
}

const _renderVersionNotice = () => {
  return (
      <div class='versionnotice-container'>
        <Spin spinning={state.loading}>
          <div class='versionnotice-container-header'>
            <span class='versionnotice-container-header-left'><Icon
                type='sound'/> {langData.base.appframe.common.versionAnnouncement}</span>
            {/* <span class='versionnotice-container-header-right'> */}
            {/* <span>langData.base.appframe.common.coreLatestVersion：{state.dataSource.versionCode}</span> */}
            {/* <span>langData.base.appframe.common.releaseTime：{dayjs(state.dataSource.releaseTime).format('YYYY-MM-DD')}</span> */}
            {/* <span>langData.base.appframe.common.nextReleaseTime：{dayjs(state.dataSource.nextReleaseTime).format('YYYY-MM-DD')}</span> */}
            {/* </span> */}
          </div>
          <Divider class="versionnotice-container-divider"/>
          <div class='versionnotice-container-instruction'>
            <div>
              <span>{langData.base.appframe.common.coreLatestVersion}：</span><span>{state.dataSource.versionCode}</span>
            </div>
            <div>
              <span>{langData.base.appframe.common.releaseTime}：</span><span>{dayjs(state.dataSource.releaseTime).format('YYYY-MM-DD')}</span>
            </div>
            <div>
              <span>{langData.base.appframe.common.nextReleaseTime}：</span><span>{dayjs(state.dataSource.nextReleaseTime).format('YYYY-MM-DD')}</span>
            </div>
          </div>
          <Divider dashed={true} class="versionnotice-container-dashed"/>
          <div class='versionnotice-container-body'>
            {renderContentList(state.dataSource.versionChanges)}
          </div>
        </Spin>
      </div>
  )
}
</script>
<style lang='less'>
@import url('./style/index.less');
</style>
