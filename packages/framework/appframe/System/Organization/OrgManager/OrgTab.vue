<!--
 * @Author: xhan4
 * @Date: 2022-05-09 09:56:29
 * @LastEditTime: 2022-05-18 10:59:10
 * @LastEditors: xhan4
 * @Description: OrgTab
-->
<template>
  <component :is="_renderOrgTab"/>
</template>

<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import OrgInfo from './OrgInfo'
import OrgRoleList from './OrgRoleList'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param: Object
})
const attrs = useAttrs()
_this.tabsOptions = [
  {
    tab: langData.base.appframe.system.basicInformation,
    key: 'orgInfo',
    content: <OrgInfo orgId={props.param.orgId} defaultParentOrgId={props.param.defaultParentOrgId}/>
  },
  {
    tab: langData.base.appframe.system.userInInstitutions,
    key: 'orgRoleList',
    content: <OrgRoleList {...props} {...attrs} orgId={props.param.orgId}/>
  }
]

const _renderOrgTab = () => {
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
