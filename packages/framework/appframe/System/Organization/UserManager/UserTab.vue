<!--
 * @Author: xhan4
 * @Date: 2022-05-09 15:50:10
 * @LastEditTime: 2023-12-07 18:54:04
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: UserTab
-->
<template>
  <component :is="_renderUserTab"/>
</template>

<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import UserInfo from './UserInfo'
import UserRoleList from './UserRoleList'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  param: Object
})

const attrs = useAttrs()
_this.tabsOptions = [
  {
    tab: langData.base.appframe.system.basicInformation,
    key: 'userInfo',
    content: <UserInfo userId={props.param.userId}/>
  },
  {
    tab: langData.base.appframe.system.userBelongsToRole,
    key: 'userRoleList',
    content: <UserRoleList {...props}{...attrs} userId={props.param.userId}/>
  }
]

const _renderUserTab = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <Tabs options={_this.tabsOptions}/>
          </Col>
        </Row>
      </div>
  )
}
</script>
<style lang="less">

</style>
