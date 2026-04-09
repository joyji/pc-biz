<!--
 * @Author: rhuang
 * @Date: 2022-05-17 09:13:33
 * @LastEditTime: 2023-12-08 11:17:28
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<template>
    <component :is='render'></component>
</template>

<script setup lang="jsx">
import MenuShuttleBox from './MenuShuttleBox'
import { Popover } from 'ant-design-vue'


let _this  = getCurrentInstance().proxy;
const { _prefix } = inject('GLOBAL_CONFIG', {})
const state = reactive({
  visible: false,
  edit: false,
  dataSource: [],
  loading: true,
  iconBoolean: false
})

onMounted(() => {
  getShortcutMenu()
  // const menuParent = document.querySelector(`.${_prefix}-shortcutmenu`).parentNode;
  // menuParent.style.zIndex = 998;
})

const getShortcutMenu = () => {
  _this.$rest.get('/shortcutMenu/query/').then(ret => {
    state.dataSource = ret
    state.loading = false
  })
}

const editIconClick = (e) => {
  e && e.stopPropagation()
  state.edit = !state.edit
  state.iconBoolean = !state.iconBoolean
}

const handleItemClick = (url, title, e) => {
  e && e.stopPropagation()
  !state.edit && _this.$flexTabs.open(title, url)
}

const deleteMenuItem = (key, e) => {
  e && e.stopPropagation()
  // const {langData} = _this.props;

  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: langData.base.appframe.common.areYouSureToDeleteTheCurrentData,
    onOk: () => {
      _this.$rest.post(`/shortcutMenu/delete/${key}`).then(() => {
        _this.$Notify.success(langData.base.appframe.common.deleteSuccess)
        getShortcutMenu()
      })
    },
    onCancel: () => {

    }
  })
}

const hide = () => {
  state.visible = false
}

const refresh = () => {
  _this.$rest.get('/shortcutMenu/query/')
    .then((data) => {
      state.dataSource = data
    })
}

const handleVisibleChange = visible => {
  state.visible = visible
}

const renderShortCutItem = (item) => {
  return (
        <div key={item.id}
            class={`${_prefix}-shortcutmenu-menus-itemv2 ${_prefix}-shortcutmenu-menus-itemv2${state.edit}`}
            onClick={(e) => handleItemClick(item.menuUrl, item.menuName, e)}
        >
            <span> {item.menuName}</span>
            <span class={`${_prefix}-shortcutmenu-menus-itemv2-delete${state.edit}`}>
                <Icon type='minus-circle' onClick={(e) => deleteMenuItem(item.id, e)} />
            </span>
        </div>
  )
}
const render = () => {
  // const {langData} = _this.props;
  const content = <MenuShuttleBox hidePopOver={hide} refresh={refresh} cutMenuDataSource={state.dataSource} />
  // 点击编辑 变换编辑图标为对号
  if (!state.iconBoolean) {
    return (<div class={`${_prefix}-shortcutmenu`}>
            <div class={`${_prefix}-shortcutmenu-box`}>
                <Spin spinning={state.loading}>
                    <div class={`${_prefix}-shortcutmenu-header`} >
                        <span>{langData.base.appframe.common.shortcutMenu}</span>
                        <span style={{ display: 'flex', marginTop: '7px' }}>
                            <Icon
                                class={`${_prefix}-shortcutmenu-header-icon`}
                                onClick={(e) => editIconClick(e)}
                                type='Icon-Btn-Edit' />
                            <Popover
                                placement="rightTop"
                                title={langData.base.appframe.common.selectShortcutMenu}
                                content={content}
                                trigger="click"
                                open={state.visible}
                                arrowPointAtCenter={true}
                                autoAdjustOverflow={false}
                                onOpenChange={handleVisibleChange}
                                getPopupContainer={() => document.querySelector('.dashboard-container')}
                            >
                                <Icon
                                    type='plus-circle' />
                            </Popover>
                        </span>
                    </div>
                    <div class={`${_prefix}-shortcutmenu-menus`}>
                        {state.dataSource.map(item => {
                          return renderShortCutItem(item)
                        })}
                    </div>
                </Spin>
            </div>
        </div>)
  } else {
    return (<div class={`${_prefix}-shortcutmenu`}>
            <div class={`${_prefix}-shortcutmenu-box`}>
                <Spin spinning={state.loading}>
                    <div class={`${_prefix}-shortcutmenu-header`}>
                        <span>{langData.base.appframe.common.shortcutMenu}</span>
                        <span style={{ display: 'flex', marginTop: '7px' }}>
                            <Icon
                                class={`${_prefix}-shortcutmenu-header-icon`}
                                onClick={(e) => editIconClick(e)}
                                type='check' />
                            <Popover
                                placement="rightTop"
                                title={langData.base.appframe.common.selectShortcutMenu}
                                content={content}
                                trigger="click"
                                open={state.visible}
                                arrowPointAtCenter={true}
                                autoAdjustOverflow={false}
                                onOpenChange={handleVisibleChange}
                                getPopupContainer={document.querySelector(`.${_prefix}-shortcutmenu`)}
                            >
                                <Icon
                                    type='plus-circle' />
                            </Popover>
                        </span>
                    </div>
                    <div class={`${_prefix}-shortcutmenu-menus`}>
                        {state.dataSource.map(item => {
                          return renderShortCutItem(item)
                        })}
                    </div>
                </Spin>
            </div>
        </div>)
  }
}

</script>
<style lang='less'>
@import url('./style/index.less');
</style>
