<!--
 * @Author: xhan4
 * @Date: 22022-04-07 09:00:09
 * @LastEditTime: 2023-12-07 18:50:18
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:新增info
-->
<template>
  <component :is="_renderBaseService"/>
</template>
<script lang="jsx" setup>
import {DetailInfo, Fieldset} from "@amix/components"


let _this  = getCurrentInstance().proxy
_this.apis = []
_this.num = 0
const state = reactive({
  data: [{
    key: _this.num,
    content: <Fieldset legend={langData.base.appframe.showCase.mainProblem}>
      <DetailInfo
          params={{id: 18}}
          dataFormId="demo-MapPersonInfo"
          dataReady={info => _this.apis[_this.num] = info}/>
    </Fieldset>
  }]
})
const addBlock = () => {
  _this.num++
  state.data = state.data.concat({
    key: _this.num,
    content: <Fieldset legend={langData.base.appframe.showCase.mainProblem}>
      <DetailInfo
          params={{id: 18}}
          dataFormId="demo-MapPersonInfo"
          dataReady={info => _this.apis[_this.num] = info}/>
    </Fieldset>
  })
}
const saveData = () => {
  _this.apis.forEach((item) => {
    item.saveData().then(ret => {
      console.log('ret:', ret)
    })
  })
}
const _renderBaseService = () => {
  return (
      <div>
        <Button class={'marginBtn'} onClick={addBlock}>{langData.base.appframe.showCase.add}</Button>
        <Button class={'marginBtn'} onClick={saveData}>{langData.base.appframe.showCase.save}</Button>
        {state.data.map((item) => {
          return <div key={item.key}>{item.content}</div>
        })}
      </div>
  )
}
</script>
<style lang="">

</style>
