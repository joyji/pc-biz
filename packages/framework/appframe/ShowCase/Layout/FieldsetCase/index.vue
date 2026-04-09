<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2022-03-30 14:34:09
 * @LastEditors: xhan4
 * @Description:FieldSet分组
-->
<template>
  <component :is="_renderLayout"/>
</template>
<script lang="jsx" setup>
import {Badge, Button, Collapse, Fieldset, Tabs} from "@amix/components"
import AnnotationCase from '../../Guide/AnnotationCase'
import Simple from '../../DetailInfo/Simple'

const Panel = Collapse.Panel
const TabPane = Tabs.TabPane
const state = reactive({
  fieldset1: <span style={{fontSize: '18px'}}>{langData.base.appframe.showCase.hello}<Badge count={109}
                                                                                            style={{backgroundColor: '#52c41a'}}/></span>
})

const {proxy} = getCurrentInstance()
const _this = proxy
const onToggle = (expanded) => {
  if (expanded) {
    _this.$Message.info(langData.base.appframe.showCase.unfold)
  } else {
    _this.$Message.info(langData.base.appframe.showCase.fold)
  }
}

// onRef = (ref) => {
//   this.simple = ref;
// };

const handleClick = () => {
  _this.simple.saveRecord()
}

const _renderLayout = () => {
  return (
      <div>
        {/* <Fieldset legend={this.state.fieldset1} showArrow={false}> */}
        {/*    <HelloWord/> */}
        {/* </Fieldset> */}
        <Fieldset legend={langData.base.appframe.showCase.globalObjectInto} >
          <AnnotationCase/>
        </Fieldset>
        <Fieldset legend={langData.base.appframe.showCase.simpleDetail} expanded={false}
                  onToggle={onToggle}>
          <Button onClick={handleClick}>{langData.base.appframe.showCase.testButton}</Button>
          <Simple
              // onRef={this.onRef}
              ref={instance => _this.simple = instance}
              langData={langData}
          />
        </Fieldset>
        <Fieldset headerType='gist' legend={langData.base.appframe.showCase.simpleDetail} >
          {/* <Fieldset legend={state.fieldset1} showArrow={false}> */}
          {/*    <HelloWord/> */}
          {/* </Fieldset> */}
        </Fieldset>
        <Fieldset
            legend={langData.base.appframe.showCase.componentsDemonstrate}
            // showArrow={true}
            // headerType='hint'
            headerType='gist'
            // class={'title'}
            onToggle={onToggle}
        >
          <div style={{height: 200}}>{langData.base.appframe.showCase.componentsDemonstrate}</div>
        </Fieldset>
      </div>
  )
}
</script>
<style lang="less">

</style>
