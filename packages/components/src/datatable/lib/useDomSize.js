/**
 * 监听传入的ref或dom节点，返回节点宽高
 *
 */

import { onUnmounted } from "vue"

function useDomSize (dom) {
  const nodeInfo = ref({
    width: 0,
    height: 0
  })
  const resizeObserverInst = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const { contentRect } = entry
      const width = Math.trunc(contentRect?.width || 0)
      const height = Math.trunc(contentRect?.height || 0)
      nodeInfo.value = {
        width,
        height
      }
    }
  })

  onMounted(() => {
    if (dom) {
      resizeObserverInst.observe(dom)
    }
  })

onUnmounted(()=>{
  resizeObserverInst.disconnect()
})
  return nodeInfo
}

export default useDomSize
