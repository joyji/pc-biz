<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-11-30 14:55:55
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-07 18:52:45
 * @FilePath: /roface_vue/appframe/ShowCase/Guide/FormWithData/index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import CustomizedForm from './CustomizedForm'


let _this  = getCurrentInstance().proxy

const data = reactive({
  email: 'Alan@amarsoft.com',
  code: 'P1001',
  name: langData.base.appframe.showCase.allen,
  engName: 'Alan',
  birth: '1990-02-02',
  height: 182,
  weight: 160,
  hobby: ['HOB6', 'HOB7', 'HOB2']
})

const handleChanges = (changedValues) => {
  Object.assign(data, changedValues)
}

const render = () => {
  return (
      <div style={{margin: '15px'}}>
        <Row gutter={10}>
          <Col span={16}>
            <CustomizedForm
                data={data}
                onValuesChange={handleChanges}
            />
          </Col>
          <Col span={8}>
            <pre class="language-bash">
                {JSON.stringify(data, null, 2)}
            </pre>
          </Col>
        </Row>
      </div>
  )
}
</script>

<style lang="less">

</style>
