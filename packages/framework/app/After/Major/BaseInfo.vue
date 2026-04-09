<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import MajorInfo from './MajorInfo';
import PublicSentiment from './PublicSentiment';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['data', 'param']);


const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  voInfo.setItemTemplate('custName', (text) => {
    console.log('----------', text);
    // return <a onClick={() => custInfoDetail(text)}>{text}</a>;
    return <a onClick={() => custInfoDetail(text)}>22222</a>;
  });
}

const render = () => {
  return (
  <div>
    <DetailInfo dataFormId="major-BaseInfo" formReady={formReady} contextPath="after" />
    <Tabs defaultActiveKey="1" type={'line'} class="snapTabs">
        <TabPane tab="重大事项信息" key="1">
          <Fieldset legend="重大事项信息">
            <MajorInfo />
          </Fieldset>
        </TabPane>
        <TabPane tab="存续项目" key="2">
          <Fieldset legend="存续项目">
            <PublicSentiment />
          </Fieldset>
        </TabPane>
      </Tabs>
  </div>
  )
}
</script>
