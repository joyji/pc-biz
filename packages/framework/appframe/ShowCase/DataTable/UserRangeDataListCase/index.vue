<!--
 * @Author: rhuang
 * @Date: 2022-03-21 10:19:50
 * @LastEditTime: 2023-12-07 18:32:17
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: UserRangeDataListCase
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Divider} from "@amix/components"

const render = () => {
  return (
      <Row gutter={8} style={{marginLeft: 5}}>
        <Col span={7}>
          <br/>
          <Divider style={{margin: '9px 0'}}/>
          <code>
                    <pre style={{fontSize: '9px'}}>
                        {langData.base.appframe.showCase.currentUser}<br/>
                        TABLE.COLUMN=:CUR_USER <br/>
                         <br/>
                      {langData.base.appframe.showCase.currentUserOrganization}<br/>
                        TABLE.COLUMN=:CUR_USER_ORG<br/>
                         <br/>
                      {langData.base.appframe.showCase.currentUserAllInstitutions}<br/>
                        TABLE.COLUMN in(:CUR_USER_OFFICE_ORG_LIST)<br/>
                         <br/>
                      {langData.base.appframe.showCase.currentUserOrganizationsAndInstitutions} <br/>
                        TABLE.COLUMN in(:CUR_USER_SUBORG_LIST)<br/>
                         <br/>
                      {langData.base.appframe.showCase.currentUserAllInstitutions} <br/>
                        TABLE.COLUMN in(:CUR_USER_OFFICE_SUBORG_LIST)<br/>
                    </pre>
          </code>
        </Col>
        <Col span={16}>
          <DataTable
              dataFormId="demo-WithUserBeanPersonList"
          />
        </Col>
      </Row>

  )
}
</script>
<style lang="">

</style>
