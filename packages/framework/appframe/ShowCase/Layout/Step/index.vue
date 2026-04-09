<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2022-03-30 14:34:09
 * @LastEditors: xhan4
 * @Description:步骤条导航
-->
<template>
  <component :is="_renderStep"/>
</template>
<script lang="jsx" setup>
import {Steps} from "@amix/components"


let _this  = getCurrentInstance().proxy
_this.steps = [
  {
    title: langData.base.appframe.showCase.titleOne,
    content: <div class='text'>{langData.base.appframe.showCase.stepOne}</div>,
    buttons: [{name: langData.base.appframe.showCase.nextStep, key: 'next_1'}]
  },
  {
    title: langData.base.appframe.showCase.titleTwo,
    content: <div class='text'>{langData.base.appframe.showCase.stepTwo}</div>,
    buttons: [{
      name: langData.base.appframe.showCase.previousStep,
      key: 'pre_2'
    }, {name: langData.base.appframe.showCase.nextStep, key: 'next_2'}]
  },
  {
    title: langData.base.appframe.showCase.titleThree,
    content: <div class='text'>{langData.base.appframe.showCase.stepThree}</div>,
    buttons: [{
      name: langData.base.appframe.showCase.previousStep,
      key: 'pre_3'
    }, {name: langData.base.appframe.showCase.nextStep, key: 'next_3'}]
  },
  {
    title: langData.base.appframe.showCase.titleFour,
    content: <div class='text'>{langData.base.appframe.showCase.stepFour}</div>,
    buttons: [{
      name: langData.base.appframe.showCase.previousStep,
      key: 'pre_4'
    }, {name: langData.base.appframe.showCase.end, key: 'next_4'}]
  }
]

const buttonClick = (key, steps, com) => {
  if (key.startsWith('next_')) {
    steps.next()
    if (key === 'next_2') {
      steps.setStatus('error')
      steps.setButtonDisabled('next_3', true)
    }
  }
  if (key.startsWith('pre_')) {
    steps.pre()
  }
}
const buttonClick2 = (key, steps, com) => {
  if (key.startsWith('next_')) {
    steps.next()
  }
  if (key.startsWith('pre_')) {
    steps.pre()
  }
}

const _renderStep = () => {
  return (
      <div class='step-container'>
        <Steps
            steps={_this.steps}
            buttonClick={buttonClick}
            // buttonStatus={{
            //   pre_2: true
            // }}
        />
        <Steps
            steps={_this.steps}
            buttonClick={buttonClick2}
            // offsetTop={400}
            // style={{ backgroundColor: '#ddd' }}
        />
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
