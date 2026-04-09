<!--
 * @Author: xhan4
 * @Date: 2022-05-19 11:30:56
 * @LastEditTime: 2023-12-07 15:52:01
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: MenuConfig
-->
<template>
  <component :is='_renderMenuConfig'></component>
</template>

<script lang="jsx" setup>
import { removeLevelMore, flatToTree, reCoverSurround } from '@/lib/menutransform'
import MenuInfo from './MenuInfo'


let _this  = getCurrentInstance().proxy
const childrenName = 'menuChildren'
const props = defineProps({
  id: String
})
const state = reactive({
  id: props.id,
  iconMap: new Map()
})
const originData = ref([])
const keyMap = new Map()
let _index = 0
const formReady = (voList) => {
  _this.voList = voList

    _this.voList.addButton([{
    name: langData.base.appframe.system.add,
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: openMenuInfo
  }, {
    selectBind: true,
    type: 'primary',
    name: langData.base.appframe.system.detail,
    onClick: editMenuInfo
  },{
    selectBind: true,
    name:'配置',
    onClick:openConfig
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.system.delete,
    onClick: deleteMenu
  }])
 
  _columnHandle()
}


const _columnHandle = () => {
  _this.voList.setColumnTemplate('name', (text, record, i) => {
    let tabIndex = record.sortCode.split('/').length - 1;
    if (!record[childrenName]) return <span style={{paddingLeft: `${13 * tabIndex}px`}}>{text}</span>;
    return <span onClick={(e) => _cellClick(e, record['id'], i + 1)} style={{display: 'block', paddingLeft: `${13 * tabIndex}px`}}>
      <Icon type='Icon-Tree-Fold' onClick={(e) => _iconClick(e, record['id'], i + 1)}
            style={{transform: state.iconMap.get(record['id']) === 'rotate' ? `rotate(90deg)` : `rotate(0)`}}/>
            {text}
    </span>
  })
}
const _cellClick = (e, key, index) => {
  let dom = e.currentTarget.children[0];
  props.toggleAttributeCell && _iconClick(false, key, index, dom)
}
const _iconClick = (e, key, index, dom) => {
  e && e.stopPropagation();
  let rows = originData.value.filter(item => item.parentMenu === key);
  // let target = e ? e.currentTarget : dom;
  if (!keyMap.get(key)) { // 展开
    if (keyMap.has(key)) { // 已经存在过key
      _this.voList.showRows(rows, reSortIndex)
    } else {
      _this.voList.addRows(rows, index, reSortIndex)
    }
    keyMap.set(key, rows.length)
    state.iconMap.set(key, 'rotate')
    // target && (target.style.transform = 'rotate(90deg)')

  } else { // 折叠
    _this.voList.hiddenRows(rows, reSortIndex)
    keyMap.set(key, 0)
    state.iconMap.set(key, 'default')
    // target && (target.style.transform = 'rotate(0)')
  }
}
const openConfig = () =>{
  
  let row = _this.voList.getAllSelectedRows()[0];
  if(row.url){
    _this.$flexTabs.open('菜单页面配置','System/SystemManage/MenuConfig/PageConfig',{
    id:row.id,
    readOnly:_this.$cache.getUser().accountType!=='Administrator'
  })
  }

}
const reSortIndex = () => {
  _this.voList.setColumnTemplate('__i', (text, record, cIndex) => {
    if (record.__hidden === true) {
      _index += 1;
    }
    if (cIndex - _index < 0) {
      _index = 0;
    }
    return cIndex - _index + 1;
  })
}

const handleRefactorData = (data) => {
  keyMap.clear();
  state.iconMap.clear();
  let dataSource =  removeLevelMore(flatToTree(reCoverSurround(data)).data)
  console.log(dataSource);
  dataSource.forEach(item => {
    item.__key = item.__key || Math.uuid()
  })
  originData.value = dataSource;
  let newData = dataSource.filter(item => !item?.parentMenu)
  return newData.length ? newData : dataSource;
}

const openMenuInfo = () => {
  openMenuInfoModal(null, langData.base.appframe.system.addMenu)
}

const editMenuInfo = () => {
  const menuId = _this.voList.getAllSelectedRows()[0].id
  openMenuInfoModal(menuId, langData.base.appframe.system.editMenu)
}

const openMenuInfoModal = (id, title) => {
  _this.$openModal(<MenuInfo />, {
    title,
    defaultButton: true,
    ...props,
    id,
    onOk: (modal, component) => {
      component.menuInfoSave((errors, values) => {
        if (!errors) {
          modal.close()
        }
      })
    },
    refresh: tableRefresh
  })
}

const deleteMenu = () => {
  const selectedRows = _this.voList.getAllSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh();
  state.iconMap.clear();
}

const _renderMenuConfig = () => {
  return (
    <div class={'menu-config'}>
      <DataTable
          pageSize={0}
          dataFormId="system-MenuList"
          params={{id: state.id}}
          formReady={formReady}
          contextPath="config"
          majorKey={'id'}
          showPagination={false}
          refactorData={handleRefactorData}
      />
    </div>
  )
}
</script>
<style lang='less'>
.menu-config{
  .ro-data-table-first-td{
    display: flex;
  }
}
   
</style>
