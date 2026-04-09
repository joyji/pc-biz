<script setup lang='jsx'>

import {  Icon,Menu } from "@amix/components"
import { removeLevelMore, flatToTree, reCoverSurround, findMenuItem } from '@/lib/menutransform'
import { cache } from '@amix/tools'
import config from '@/lib/config'
import MenuSearch from './../megamenu/MenuSearch.vue'
import NavChildren from './NavChildren.vue'
import { useAppStore } from '@/stores/app'
import { watch } from "vue"
const { _prefix } = inject('GLOBAL_CONFIG', {})
defineOptions({
  name: 'NavTree'
})

const { getItem, setItem } = cache

const { SubMenu } = Menu
const _this = getCurrentInstance().proxy
const pageStyle = config.surface.defaultOptions.pageStyle
const props = defineProps({
  LogoIcon: Object,
  selectedKey: String
})

const _getTreeArr = (key) => {
  let treeArray = []
  if (key && key.length < 30) {
    key.split('-').forEach((item, index, array) => {
      treeArray.push(array.slice(0, index + 1).join('-'))
    })
    setItem('menuId', treeArray)
  } else {
    treeArray = JSON.parse(getItem('menuId'))
  }
  return treeArray
}
const store = useAppStore()
const state = reactive({
  flag: true,
  menuData: [],
  flatMenuData: [],
  collapsed: false,
  showNav: null,
  navmenu: [],
  menuItem: {},
  selectedKeys: []
})

watch(() => store.menuList, (newMenu, oldMenu) => {
  if (newMenu.length > 0) {
    const res = reCoverSurround(newMenu)
    const dataSource = removeLevelMore(flatToTree(res).data)
    store.menuMount(dataSource)
    if (state.flag) {
      state.flatMenuData = res
      state.menuData = dataSource
    }
  }
}, { immediate: true })

watch(() => store.activeTabId, (newTabId, oldTabId) => {
  if (newTabId !== oldTabId) {
    state.selectedKeys = _getTreeArr(newTabId)
  }
})

onUnmounted(() => {
  state.flag = false
})
const _menuClick = (e) => {
  e.key = e.key || e.id;
  if (e && e.key) {
    const item = state.flatMenuData.length && findMenuItem(state.flatMenuData, e.key)
    const { name, url, param, id } = item
    if (item.container && item.container === 'iframe') {
      _this.$flexTabs.createIframeTab({ ...item })
    } else {
      // _this.flexTabsInstance.createTab({...item});
      _this.$flexTabs.createTab(name, url, param, id)
    }
  }
}
const _renderSecondMenu = (menu) => {
  if (menu.children) {
    return (
      <SubMenu
        key={menu.id}
        title={<span><span>{menu.name}</span></span>}
        style={{ margin: '4px 0px 8px' }}
      >
        {menu.children.map(item => _renderSecondMenu(item))}
      </SubMenu>
    )
  }
  return (
    <Menu.Item
      key={menu.id}
      disabled={!menu.url}
    >
      <span>{menu.name}</span>
    </Menu.Item>
  )
}
const _renderMenu = (menu) => {
  const _collapsed = store.menuWidth < 90;
  if (store.menuType !== 'megaTree') {
    if (menu.children) {
      const coll = pageStyle ? !store.navTreeCollapse : _collapsed
      return (
        <SubMenu
          key={menu.id}
          title={
            <div onMouseenter={(e) => {
              _collapsed && showNavChildren(true, menu.children, e.currentTarget?.parentElement?.parentElement)
            }}
              onMouseleave={(e) => {
                _collapsed && menuStyle(e.currentTarget?.parentElement?.parentElement, "leave")
              }} >
              <Icon style={{ fontSize: '16px' }} type={menu.icon} />
              <span
                style={coll ? { maxWidth: 0, display: 'inline-block', opacity: 0 } : {}}
              >{menu.name}</span>
            </div>
          }
          disabled={_collapsed}
          style={{ margin: '4px 0px 8px', fontSize: '14px' }}
        >
          {menu.children.map(item => _renderSecondMenu(item, _prefix))}
        </SubMenu>
      )
    }
    return (
      <Menu.Item
        key={menu.id}
        style={{ margin: '4px 0px 8px' }}
      >
        <Icon style={{ fontSize: '16px' }} type={menu.icon || 'windowso'} />
        <span>{menu.name}</span>
      </Menu.Item>
    )
  }
  if (menu.children) {
    return (
      <SubMenu
        key={menu.id}
        title={<span><span>{menu.name}</span></span>}
        style={{ margin: '4px 0px 8px', fontSize: '14px' }}
      >
        {menu.children.map(item => _renderSecondMenu(item, _prefix, store.menuType))}
      </SubMenu>
    )
  }
  return (
    <Menu.Item
      key={menu.id}
    // disabled={!!menu.url}
    >
      <span>{menu.name}</span>
    </Menu.Item>
  )
}

const menuStyle = (e, type) => {
  if (type === "enter") {
    e.style.background = store.themeColor;
  } else if (type === "leave") {
    e.style.background = "white";
  }
}
const _menuTree = (prefix, menuType) => {
  const coll = !pageStyle ? store.menuWidth : !store.navTreeCollapse
  if (menuType !== 'megaTree') {
    return (
      <div>
        <div class={`${prefix}-leftTree-container-menu ${prefix}-navtree-bg-theme-${store.theme}`}>
          <MenuSearch
            {...props}
            navtree
            fold={!store.navTreeCollapse}
            foldFunc={() => {
              store.menuWidth = store.navTreeCollapse ? 66 : parseInt(config.surface.defaultOptions.menuWidth) + 15 || 200
              store.navTreeCollapse = !store.navTreeCollapse
            }}
          />
          <Menu
            openKeys={state.selectedKeys}
            selectedKeys={state.selectedKeys}
            mode='inline'
            theme={store.theme || 'light'}
            inlineCollapsed={!store.navTreeCollapse}
            onClick={e => _menuClick(e)}
            class={`cust-menu`}
            style={{ width: '100%' }}
          >
            {state.menuData.map(menu => _renderMenu(menu))}
          </Menu>
        </div>
      </div>
    )
  }
  return (
    <div>
      <div class={`${prefix}-container-menu`}>
        <Menu
          openKeys={state.selectedKeys}
          selectedKeys={state.selectedKeys}
          mode='inline'
          theme='light'
          inlineCollapsed={pageStyle ? coll : state.collapsed}
          onClick={e => _menuClick(e)}
          class={`cust-menu`}
        >
          {store.treeData.map(menu => _renderMenu(menu))}
        </Menu>
      </div>
    </div>
  )
}
const showNavChildren = (value, navmenu, e) => {
  state.showNav = value;
  state.navmenu = navmenu;
  if (e) {
    state.menuItem = e;
    menuStyle(e, 'enter')
  }
}
const _navTree = () => {
  if (!props.selectedKey || store.menuType === 'megaMenu') {
    return null;
  }
  if (store.menuType !== 'megaTree') {
    return (
      <div
        class={`${_prefix}-leftTree-container`}
        onMouseleave={() => {
          store.menuWidth < 90 && showNavChildren(false)
        }}
        style={{
          width: !store.navTreeCollapse
            ? "46px"
            : "180px",
        }}
      >
        {_menuTree(_prefix, store.menuType)}
        <NavChildren
          style={{ display: state.showNav ? 'flex' : 'none' }}
          showNavChildren={showNavChildren}
          menuStyle={menuStyle}
          navmenu={state.navmenu}
          menuClick={_menuClick}
          themeColor={store.themeColor}
          menuItem={state.menuItem}
        />
      </div>
    )
  }
  return (
    <div class={`${_prefix}-container`}
      style={{ display: store.treeState, width: config.surface.menuWidth || '250px', textAlign: 'left' }}>
      {_menuTree(_prefix, store.menuType)}
    </div>
  )
}

</script>

<template>
  <!-- <component  v-if="props.selectedKeys" :is="_navTree" /> -->
  <component :is='_navTree' />
</template>

<style lang='less'>
@import url('./style/index.less');

ul,
li {
  padding: 0;
  margin: 0;
  list-style: none
}
</style>
