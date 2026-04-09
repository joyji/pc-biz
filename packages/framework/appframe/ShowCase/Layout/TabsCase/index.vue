<template>
  <component :is="renderTabsCase"/>
</template>
<script lang="jsx" setup>
import {reactive} from 'vue';
import {Col, Collapse, Row, Tabs} from "@amix/components";

import HelloWord from "../../Guide/HelloWord";
import AnnotationCase from "../../Guide/AnnotationCase";
import Simple from "../../DetailInfo/Simple";

let _this  = getCurrentInstance().proxy

const state = reactive({
  tabsOptions: [
    {
      tab: langData.base.appframe.showCase.hello,
      key: 'roleInfo',
      content: <HelloWord/>
    },
    {
      tab: langData.base.appframe.showCase.globalObjectInto,
      key: 'roleToPrivilegeList',
      content: <AnnotationCase/>
    },
    {
      tab: langData.base.appframe.showCase.simpleDetail,
      key: 'roleToUserList',
      content: <Simple/>
    }
  ],
  tabsOptionsComp: [
    {
      tabComp: langData.base.appframe.showCase.hello,
      keyComp: 'roleInfo',
      contentComp: <HelloWord/>
    },
    {
      tabComp: langData.base.appframe.showCase.globalObjectInto,
      keyComp: 'roleToPrivilegeList',
      contentComp: <AnnotationCase/>
    },
    {
      tabComp: langData.base.appframe.showCase.simpleDetail,
      keyComp: 'roleToUserList',
      contentComp: <Simple/>
    }
  ]
})
const onTabsChange = (activityKey) => {
  _this.$Notify.info({
    message: 'activityKey',
    description: activityKey
  });
};
const renderTabsCase = () => {
  return (
      <div>
        <Row gutter={10}>
          <Col span={12}>
            <Collapse defaultActiveKey={['codeTabCase']}>
              <Panel header={langData.base.appframe.showCase.codeGenerationTab} key="codeTabCase">
                <Tabs
                    // didMount={this.didMount}
                    // options={this.tabsOptionsComp}
                    options={state.tabsOptions}
                    offsetTop={300}
                    // compName={'contentComp'}
                    // tabName={'tabComp'}
                    // keyName={'keyComp'}
                    //forceUpdate
                    onTabsChange={onTabsChange}
                />
              </Panel>
            </Collapse>
          </Col>
          <Col span={12}>
            <Collapse defaultActiveKey={['paramTabCase']}>
              <Panel header={langData.base.appframe.showCase.directEncodingTab} key="paramTabCase">
                <Tabs
                    defaultActiveKey="1"
                    onTabsChange={onTabsChange}
                    type='card'
                >
                  <TabPane tab="Tab 1" key="1">Content of Tab Pane 1</TabPane>
                  <TabPane tab="Tab 2" key="2">Content of Tab Pane 2</TabPane>
                  <TabPane tab="Tab 3" key="3">Content of Tab Pane 3</TabPane>
                </Tabs>
              </Panel>
            </Collapse>
          </Col>
        </Row>
      </div>
  );
}
</script>
