<!--
 * @Author: xhan4
 * @Date: 2022-04-06 10:46:56
 * @LastEditTime: 2022-04-06 09:42:09
 * @LastEditors: xhan4
 * @Description:嵌入组件块
-->
<template>
  <component :is="_renderEmbedBlockCase"/>
</template>
<script lang="jsx" setup>
import {Button, Fieldset} from "@amix/components"

import EmbedBlock from '@/framework/embedblock';

let _this  = getCurrentInstance().proxy
const ready1 = (block) => {
  _this.block1 = block
}

const ready2 = (block) => {
  _this.block2 = block
}

const doFunc1 = () => {
  _this.block1.func1('FIRST')
}

const doFunc2 = () => {
  _this.block2.func1('SECOND')
}

const _renderEmbedBlockCase = () => {
  return (
      <div>
        <Button class={'marginBtn'} type="primary"
                onClick={doFunc1}>{langData.base.appframe.showCase.callFirstComponentMethod}</Button>
        <Fieldset legend={langData.base.appframe.showCase.firstLink}>
          <EmbedBlock url={'ShowCase/Guide/HelloWord'} param={{title: langData.base.appframe.showCase.first}}
                      ready={ready1}/>
        </Fieldset>
        <br/>
        <Button class={'marginBtn'} type="primary"
                onClick={doFunc2}>{langData.base.appframe.showCase.callSecondComponentMethod}</Button>
        <Fieldset legend={langData.base.appframe.showCase.secondLink}>
          <EmbedBlock url={'ShowCase/Guide/HelloWord'} param={{title: langData.base.appframe.showCase.second}}
                      ready={ready2}/>
        </Fieldset>
      </div>

  )
}

</script>
<style lang="less">

</style>
