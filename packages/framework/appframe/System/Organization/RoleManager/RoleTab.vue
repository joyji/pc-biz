<!--
 * @Author: xhan4
 * @Date: 2022-05-09 16:16:27
 * @LastEditTime: 2023-12-08 10:36:47
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: RoleTab
-->
<template>
  <component :is="_renderRoleTab"/>
</template>

<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import RoleInfo from './RoleInfo'
import RoleToUserList from './RoleToUserList'
// import RoleToPrivilegeList from './RoleToPrivilegeList'
import RolePermissionTab from './RolePermissionTab.vue'



let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object
})


  _this.tabsOptions = [
  {
    tab: langData.base.appframe.system.basicInformation,
    key: 'roleInfo',
    content: <RoleInfo roleId={props.param.roleId}/>
  },
  {
    tab: langData.base.appframe.system.useInRole,
    key: 'roleToUserList',
    content: <RoleToUserList roleId={props.param.roleId}/>
  },
  {
    // tab: langData.base.appframe.system.permission,
    // key: 'roleToPrivilegeList',
    // content: <RoleToPrivilegeList roleId={props.param.roleId} roleCode={props.param.roleCode}/>
    tab: '权限配置',
    key: 'rolePermissionTab',
    content: <RolePermissionTab roleId={props.param.roleId} roleCode={props.param.roleCode} readOnly={_this.$cache.getUser().accountType!=='Administrator'}/>
  }
]


const _renderRoleTab = () => {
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
