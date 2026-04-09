<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-11-30 17:06:57
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-07 14:43:16
 * @FilePath: /roface_vue/appframe/Common/Dashboard/Board/DashboardContainer.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import { AppstoreOutlined } from '@ant-design/icons-vue'
import { cache } from '@amix/tools'
import { get } from '@/lib/rest'
import Board from './board'
const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  refresh: Function,
  param: Object,
})

const state = reactive({
  dataSource: [],
  fold: true
})


onMounted(() => {
  get(`/common/dashboard/${cache.getUser().id}`)
    .then((data) => {
      const _d = data.map(item => ({ ...item, i: item.boardKey, x: item.axisX || 0, y: item.axisY || 0, w: item.sizeW || 1, h: item.sizeH || 1 }))
      state.dataSource = _d
    })
})

const handleFold = () => {
  state.fold = !state.fold
}

const render = () => {
  return (
      <div>
        <div class={`${_prefix}-dashboardcta`}>
          <AppstoreOutlined
              style={{ position: 'fixed', top: '76px', right: '8px', cursor: 'pointer', zIndex: 676 }}
              onClick={() => handleFold()}
          />
          <Board
            fold={state.fold}
            dataSource={state.dataSource}
            param={props.param}
            handleFold={handleFold}
          />
        </div>
      </div>
  )
}
</script>
