<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
const props = defineProps([])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const state = reactive({
  loading: false,
  rotate: '',
  groups: [{
    key: 'meeting_1',
    meetingName: langData.base.appframe.common.projectWillBe,
    meetingNum: 2,
    pendingTask: 2,
    url: ''
  },
    {key: 'meeting_2', meetingName: langData.base.appframe.common.judges, meetingNum: 2, pendingTask: 2, url: ''},
    {
      key: 'meeting_3',
      meetingName: langData.base.appframe.common.investmentCommittee,
      meetingNum: 2,
      pendingTask: 2,
      url: ''
    }],
  key: 'meeting_3',
  meetingName: langData.base.appframe.common.investmentCommittee,
  meetingNum: 2,
  pendingTask: 2,
  url: '',

});
onMounted(() => {
  // _this.getData();
})

const resetGroupsData = (value) => {
  // 重置meetingNum,pendingTask,url(url用于打开页面)
  return state.groups.map(item => {
  });
}
const refresh = () => {
  state.rotate = 'rotate';
  // _this.getData(true);
}
const openPage = (title, url) => {
  _this.$flexTabs.open(title, url);
}

const render = () => {
  const prefix = 'ro'
  const {
    rotate,
    groups
  } = state;
  return <div class={`${prefix}-meeting`}>
    <div class={`${prefix}-meeting-header`}>
      <div>&nbsp;&nbsp;&nbsp;&nbsp;{langData.base.appframe.common.meetingManagement}</div>
      <div class={`${prefix}-meeting-header-icon ${prefix}-meeting-header-${rotate}`}>
        <Icon onClick={refresh} type="fa-refresh"/>
      </div>
    </div>
    <Divider class={`${prefix}-meeting-divider`}/>
    <Spin spinning={!!rotate}>
      <div class={`${prefix}-meeting-container`}>
        <div class={`${prefix}-meeting-container-totals`}>
          <span class={`${prefix}-meeting-container-totals-icon`}><Icon
              type='user'/></span><span>{langData.base.appframe.common.iParticipateInMeeting}</span>
        </div>
        <div class={`${prefix}-meeting-container-groups`}>
          {groups.map(item => {
            return <div key={item.key} class={`${prefix}-meeting-container-groups-item`}>
                                        <span class={`${prefix}-meeting-container-groups-item-icon`}>
                                            <Icon onClick={() => openPage(item.meetingName, item.url)} type='user'/>
                                        </span>
              <div class={`${prefix}-meeting-container-groups-item-right`}>
                                            <span>
                                                <span class={`${prefix}-meeting-container-groups-item-right-color`}>
                                                    {item.meetingName}：
                                                </span>{item.meetingNum}{langData.base.appframe.common.number}
                                            </span>
                <span>{langData.base.appframe.common.toDoTasks}：{item.meetingNum}{langData.base.appframe.common.number}</span>
              </div>
            </div>;
          })}
        </div>
      </div>
    </Spin>
  </div>;
}

</script>
<style lang='less'>
@import './style/index.less';
</style>
