<template>
  <component :is="_renderAdditionalnavigation" />
</template>
<script setup lang="jsx">
import { onUnmounted, onUpdated } from 'vue';
import { Icon, } from '../index'
import { eventBus, cache } from '@amix/tools';
// import $ from 'jquery'

const COMPONENT_NAME = 'RoAdditionalNavigation'
defineOptions({
  name: COMPONENT_NAME,
})
const state = reactive({
  open: false,
  fieldsetList: undefined,
  fixed: false,
  showNavigation: false,
  activeNavigation: undefined,
  __id: undefined
})
onUpdated(() => {

})
watch(() => state.__id, (a, b) => {
  state.__id && state.open && handlerMouseover()
})
const update = (id) => {
  if (id) {
    state.__id = document.getElementById(id) && document.getElementById(id).parentNode.id;

  } else {
    let id = cache.getCache('activeTabId')
    if (document.getElementById(id)&&Array.from(document.getElementById(id).querySelectorAll('.ro-workflow-tabs-pane')).length>0) {
      let activeTab = Array.from(document.getElementById(id).querySelectorAll('.ro-workflow-tabs-pane')).filter(item => item.classList.contains('ant-tabs-tabpane-active'))
      if (activeTab.length > 0) {
        id = activeTab[0].id
      }
    }
    state.__id = id;
  }
  eventBus.on('renderNavigation', () => renderNavigation(state.__id))
  renderNavigation(state.__id)

}
onUnmounted(()=>{
  eventBus.off('renderNavigation')
})
const renderNavigation = (id) => {
  if (!document.getElementById(id)) {
    return;
  }
  if (Array.from(document.getElementById(id).querySelectorAll('.ro-fieldset')).length > 0) {
    state.showNavigation = true
  } else {
    state.showNavigation = false
  }
}
const hasAncestorWithClass = (element, className, parent) => {
  if (element && element.parentNode !== parent) {
    // 检查父元素，直到没有更多父元素为止  
    if (element.parentNode) {
      if (element.parentNode.tagName === 'DIV' && element.parentNode.classList.contains(className)) {
        return true;
      }
      return hasAncestorWithClass(element.parentNode, className, parent);
    }
  }
  // 如果没有找到，返回false  
  return false;
}

const getDOMTreeByClass = (elements) => {
  // 使用querySelectorAll获取所有具有指定class的元素  
  const domTree = [];
  if (elements && elements.length == 0) {
    return null;
  }
  // 遍历这些元素  
  elements.forEach(element => {
    // 创建一个对象来表示当前元素  
    const node = {
      key: element.dataset.key,
      element: element,
      children: [] // 用于存储子元素的信息（递归处理）  
    };
    //只遍历最外层
    const childElements = Array.from(element.querySelectorAll(`.ro-fieldset`)).filter(child => !hasAncestorWithClass(child, 'ro-fieldset', element))
    Array.from(childElements).forEach(child => {

      if (child.querySelectorAll(`.ro-fieldset`).length > 0) {
        node.children.push({
          key: child.dataset.key,
          element: child,
          children: getDOMTreeByClass(Array.from(child.querySelectorAll(`.ro-fieldset`)).filter(c => !hasAncestorWithClass(c, 'ro-fieldset', child)))

        });
      } else {
        node.children.push({
          key: child.dataset.key,
          tagName: child.tagName.toLowerCase(),
          element: child,
        });
      }
    });
    domTree.push(node);
  });

  return domTree;
}
const handlerMouseover = () => {
  //左侧导航图标未绑定页面的fieldSet时，先绑定。(页面dom 异步加载时会出现，如合同出具-合同资料tab)
  if(!state.__id){
    update();
  }

  let fieldset = Array.from(document.getElementById(state.__id).querySelectorAll('.ro-fieldset'))
  let parentFieldset = []
  fieldset.forEach((item, index) => {
    if (!hasAncestorWithClass(item, 'ro-fieldset', document.getElementById(state.__id)) && (!(window.getComputedStyle(item).display && window.getComputedStyle(item).display === 'none'))) {
      parentFieldset.push(item)
    }
  })
  state.fieldsetList = getDOMTreeByClass(parentFieldset);
  if(!state.activeNavigation){
    state.activeNavigation = state.fieldsetList[0]?.key
  }
  state.open = true;


}
const handlerMouseout = () => {
  if (!state.fixed) {
    state.open = false;
  }
}
const setFixed = () => {
  state.fixed = !state.fixed
}

const selectNavigation = (fieldset) => {
  console.log(fieldset.element);
  state.activeNavigation = fieldset.key;
  _scrollTop(fieldset.element)
  // document.querySelector(`#${state.__id}`).scrollTop =fieldset.element
  // fieldset.element.scrollIntoView()
}
const _scrollTop = (dom) => {
  const rect = dom.getBoundingClientRect() // 返回元素的大小及其相对于视口的位置。
  const tab = document.getElementById(state.__id)
  let scrollDom =undefined
  let  scrollHeight =undefined
  let top = rect.top - 160 - 25
  if(tab.getElementsByClassName('ro-topFixed-content')&&tab.getElementsByClassName('ro-topFixed-content').length>0){
    scrollDom = tab.getElementsByClassName('ro-topFixed-content')[0]
    scrollHeight = scrollDom.scrollHeight
    top = top + 50
  }else{
    scrollDom = tab
    scrollHeight = scrollDom.scrollHeight
  }
  // const workflowDom = tab.querySelector('.ro-workflow-proc-collapse')

  // if (workflowDom) {
  //   top -= 105
  // }
  // if (state.__id.startsWith('ro-workflow-tabs-pane-')) {

  // }
  let currentTop = scrollDom.scrollTop + top
  if (currentTop < 0) {
    currentTop = 0
  } else if (currentTop > scrollHeight) {
    currentTop = scrollHeight
  }
  // $(scrollDom).animate({
  //   scrollTop: currentTop
  // }, 500)
  scrollDom.scrollTo({
    top: currentTop,
    behavior: 'smooth'
  })
}
const _renderActiveNavigation = (fieldsetList, level) => {
  let divs = []
  if (!fieldsetList || fieldsetList && fieldsetList.length === 0) {
    return null;
  }
  fieldsetList.forEach(item => {
    divs.push(
      <>
        <div class={`ro-additional-navigation-item ${(item.key === state.activeNavigation) ? 'ro-additional-navigation-item-active' : ''}`} style={{ paddingLeft: (level + 1) * 15 + 'px' }} onClick={() => selectNavigation(item)}>{item.element.dataset.fieldsetTitle}</div>
        <>{item.children && item.children.length > 0 && _renderActiveNavigation(item.children, level + 1)}</>
      </>)
  })


  return divs
}
const _renderAdditionalnavigation = () => {
  if (!state.showNavigation) {
    return null;
  }
  if (state.open) {
    if (!state.fieldsetList || state.fieldsetList.length === 0) {
      return null;
    }
    return (
      <div class='ro-additional-navigation-active' onMouseleave={handlerMouseout} key={state.__id}>
        <div class={'ro-additional-navigation-header'}>
          <div class={'ro-additional-navigation-header-title'}>索引</div>
          <Icon type={'gy-anchor'} class={`ro-additional-navigation-header-anchor ${state.fixed && 'ro-additional-navigation-header-anchor-active'}`} onClick={setFixed} />
        </div>

        <div class={'ro-additional-navigation-list'}>{_renderActiveNavigation(state.fieldsetList, 0)}
        </div>
      </div>
    )
  } else {
    return (<div class='ro-additional-navigation-inactive' onMouseenter={handlerMouseover} key={state.__id}>
      <div class={`ro-additional-navigation-inactive-bg`}>
        <Icon type={'gy-menu'} class={'ro-additional-navigation-menu'} />

      </div>
    </div>)
  }
}
defineExpose({
  update
})
</script>
<style lang="less">
@import url('./style/index.less');
</style>
