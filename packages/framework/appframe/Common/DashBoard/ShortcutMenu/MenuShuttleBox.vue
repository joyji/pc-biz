<!--
 * @Author: rhuang
 * @Date: 2022-05-17 09:13:33
 * @LastEditTime: 2023-12-08 10:27:52
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import TreeTransfer from './TreeTransfer'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  refresh: Function,
  hidePopOver: Function
})
const state = reactive({
  targetKeys: [],
  treeData: [],
  transferDataSource: []
})

onMounted(() => {
  _this.$rest.get('/shortcutMenu/queryAllMenu')
      .then((data) => {
        if (data) {
          const treeData = JSON.parse(data)
          getShortcutMenu(treeData)
        }
      }).catch((error) => {
        console.error(error)
      })
})

const getShortcutMenu = (treeData) => {
  const menuIdList = []
  _this.$rest.get('/shortcutMenu/query/')
      .then(ret => {
        ret.forEach(item => {
          menuIdList.push(item.meunId)
        })
        state.treeData = treeData
        state.targetKeys = menuIdList
      })
}

const onChange = targetKeys => {
  state.targetKeys = targetKeys
}

const addMenuItem = () => {
  const keys = state.targetKeys
  if (keys.size() > 8) {
    _this.$Message.info(langData.base.appframe.common.maximumShortcut)
  } else {
    const targetKeys = JSON.stringify(state.targetKeys)
    _this.$rest.post(`/shortcutMenu/addMenuItem/${targetKeys}`)
        .then(() => {
          _this.$Message.success(langData.base.appframe.common.addSuccess)
          _this.$refresh()
          props.hidePopOver()
        }).catch((error) => {
          console.error(error)
        })
  }
}

const closeMenuItem = () => {
  props.hidePopOver()
  getShortcutMenu(state.treeData)
}

const render = () => {
  if (state.treeData) {
    return (
        <div>
          <div>
            <TreeTransfer dataSource={state.treeData} targetKeys={state.targetKeys} onChange={onChange}/>
          </div>
          <div style={{height: '34px'}}>
            <Button style={{position: 'absolute', right: '30px', bottom: '8px'}} type="primary"
                    onClick={addMenuItem}>确定</Button>
            <Button style={{position: 'absolute', right: '100px', bottom: '8px'}} onClick={closeMenuItem}>取消</Button>
          </div>
        </div>
    )
  } else {
    return (<div/>)
  }
}
</script>
<style lang='less'>
</style>
