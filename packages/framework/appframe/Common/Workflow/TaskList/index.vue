<!--
 * @Author: rhuang
 * @Date: 2022-04-18 15:06:42
 * @LastEditTime: 2023-12-07 15:54:20
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: TaskList
-->
<template>
<component :is='render'></component>
</template>
<script setup lang="jsx">
import PendingTaskList from './PendingTaskList'
import DoneTaskList from './DoneTaskList'
import AuthPendingTaskList from './AuthPendingTaskList'

const { surface } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;

const pageStyle = surface.defaultOptions.pageStyle
const props = defineProps({
  param: Object
})
const attrs = useAttrs()
const state = reactive({
  taskObj: null,
  tabsOptions: []
})

onMounted(() => {
  _this.$rest.get('/workflow/resource/dashboard').then(ret => {
    state.taskObj = ret
  })

  let tabsOptions = []
  _this.$rest.get('/workflow/resource/checkAuthWorkflow').then(ret => {
    const users = []
    if (ret.authUsers !== null) {
      ret.authUsers.forEach(item => {
        users.push(item)
      })
    }

    if (ret.auth === true) { // 授权他人
      tabsOptions = [
        {
          tab: langData.base.appframe.common.toDealWith,
          key: 'pending'
        },
        {
          tab: langData.base.appframe.common.iParticipateInProcess,
          key: 'done',
          content: <DoneTaskList {...props} {...attrs} users={users} />
        }
      ]
      state.tabsOptions = tabsOptions
    } else {
      if (ret.beAuth === true) { // 他人授权自己
        tabsOptions = [
          {
            tab: langData.base.appframe.common.toDealWith,
            key: 'pending',
            content: <PendingTaskList {...props} {...attrs} />
          },
          {
            tab: langData.base.appframe.common.iParticipateInProcess,
            key: 'done',
            content: <DoneTaskList {...props} {...attrs} users={users} />
          },
          {
            tab: langData.base.appframe.common.toDealWithAuthorize,
            key: 'authorize',
            content: <AuthPendingTaskList {...props} {...attrs} users={ret.authUsers} />
          }
        ]
        state.tabsOptions = tabsOptions
      } else { // 正常情况 即不授权他人也为被法人授权
        tabsOptions = [
          {
            tab: langData.base.appframe.common.toDealWith,
            key: 'pending',
            content: <PendingTaskList {...props} {...attrs} />
          },
          {
            tab: langData.base.appframe.common.iParticipateInProcess,
            key: 'done',
            content: <DoneTaskList {...props} {...attrs} users={users} />
          }
        ]
        state.tabsOptions = tabsOptions
      }
    }
  })
})
const renderHeader = () => {
  if (!pageStyle) {
    return (
            <div class='workflow-header'>
                <div class='workflow-header-item'>
                    <span class='workflow-header-item-icon workflow-header-item-icon1'>
                        <Icon type='user' />
                    </span>
                    <span class='workflow-header-item-text'>
                        <span>{langData.base.appframe.common.myToDo}</span>
                        <span><h1>{state.taskObj ? state.taskObj.pendingTaskCount : 0}</h1>{langData.base.appframe.common.tasks}</span>
                    </span>
                </div>
                <div class='workflow-header-item'>
                    <span class='workflow-header-item-icon workflow-header-item-icon2'>
                        <Icon type='clock-circle' />
                    </span>
                    <span class='workflow-header-item-text'>
                        <span>{langData.base.appframe.common.thisWeekAverageProcessingTime}</span>
                        <span><h1>{state.taskObj ? state.taskObj.averageTimeOfTask : 0}</h1>{langData.base.appframe.common.minutes}</span>
                    </span>
                </div>
                <div class='workflow-header-item'>
                    <span class='workflow-header-item-icon workflow-header-item-icon3'>
                        <Icon type='check-circle' />
                    </span>
                    <span class='workflow-header-item-text'>
                        <span>{langData.base.appframe.common.thisWeekCompletedTask}</span>
                        <span><h1>{state.taskObj ? state.taskObj.completedTaskCount : 0}</h1>{langData.base.appframe.common.tasks}</span>
                    </span>
                </div>
            </div>
    )
  } else {
    return (
            <div class='workflow-headerv2'>
                <div class='workflow-headerv2-item workflow-headerv2-item1'>
                    <span class='workflow-headerv2-item-icon'>
                        <Icon type='fa-hourglass' />
                    </span>
                    <span class='workflow-headerv2-item-text'>
                        <span>{langData.base.appframe.common.myToDo}</span>
                        <span><h1>{state.taskObj ? state.taskObj.pendingTaskCount : 0}</h1>{langData.base.appframe.common.tasks}</span>
                    </span>
                </div>
                <div class='workflow-headerv2-item workflow-headerv2-item2'>
                    <span class='workflow-headerv2-item-icon'><Icon type='clockcircleo' /></span>
                    <span class='workflow-headerv2-item-text'>
                        <span>{langData.base.appframe.common.thisWeekAverageProcessingTime}</span>
                        <span><h1>{state.taskObj ? state.taskObj.averageTimeOfTask : 0}</h1>{langData.base.appframe.common.minutes}</span>
                    </span>
                </div>
                <div class='workflow-headerv2-item workflow-headerv2-item3'>
                    <span class='workflow-headerv2-item-icon'><Icon type='fa-address-card' /></span>
                    <span class='workflow-headerv2-item-text'>
                        <span>{langData.base.appframe.common.thisWeekCompletedTask}</span>
                        <span><h1>{state.taskObj ? state.taskObj.completedTaskCount : 0}</h1>{langData.base.appframe.common.tasks}</span>
                    </span>
                </div>
            </div>
    )
  }
}
const render = () => {
  return (
    props.param?.__id === 'Home'
      ? <Col span={24}>
            <div class={'task-list'}>
                {/* {this.renderHeader()} */}
                {/* <Divider class='workflow-line'/> */}
                <Tabs options={state.tabsOptions} />
            </div>
        </Col>
      : <Col span={24}>
            <Tabs options={state.tabsOptions} />
        </Col>
  )
}

</script>
<style lang="less">
@import url('./style/index.less');
</style>
