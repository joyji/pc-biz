<template>
<component :is='render'></component>
</template>
<script setup lang="jsx">
import { DataTable, Icon } from '../index'
import { objectFuncs } from "@amix/tools"

const COMPONENT_NAME = 'RoTreeTable'
defineOptions({
  name: COMPONENT_NAME
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { filterProps } = objectFuncs
const props = defineProps({
  //是否关闭点击单元格收起
  toggleAttributeCell: {
    type: Boolean,
    default: false
  },
  //切换属性
  toggleAttribute: {
    type: String
  },
  //是否展开全部
  expandAll: {
    type: Boolean,
    default: false
  },
  //行数据唯一识别码	
  keyAttribute: {
    type: String,
    default: '__key'
  },
  //父级属性	
  parentAttribute: {
    type: String
  },
  //DataTable实例，无数据	
  formReady: {
    type: Function
  },
  //DataTable实例，有数据
  dataReady: {
    type: Function
  },
  //是否隐藏高级搜索表格
  hideAdBtn: {
    type: Boolean
  }
})
const attrs = useAttrs()
const state = reactive({
  showKeys: []
})

const _this = getCurrentInstance().proxy
_this.allParentKeys = []
_this.index = 0
_this.parents = {}
_this.children = {}
_this.simpleChildren = {}

const _formReady = (table) => {
  _this.table = table
  // const tempTable = table
  // const columns = tempTable.getColumns()
  // table.setColumns(columns.map((column) => {
  //   return {
  //     ...column,
  //     render: (text, record, cIndex) => {
  //       if (column.key === props.toggleAttribute) {
  //         return _renderColumn(text, record, _this.newData)
  //       } else if (column.key === '__i') {
  //         if (record.__hidden === true) {
  //           _this.index += 1
  //         }
  //         if (cIndex - _this.index < 0) {
  //           _this.index = 0
  //         }
  //         console.log(cIndex - _this.index + 1, '---', _this.index)
  //         return cIndex - _this.index + 1
  //       }
  //       return column.render(text, record, cIndex)
  //     }
  //   }
  // }), () => {
  //   props.formReady && props.formReady({ ...tempTable, expand: _expand, collapse: _collapse })
  // })
  props.formReady && props.formReady({ ...table, expand: _expand, collapse: _collapse })
}
const _getChildrenData = (key, newData) => {
  const childrenArray = []
  const getChildren = (parentKey, dataList) => {
    let children = dataList.filter(d => d[props.parentAttribute] === parentKey)
    const childrenKey = children.map(c => c[props.keyAttribute])
    const isParent = childrenKey.filter(c => _this.allParentKeys.includes(c))
    if (isParent.length > 0) {
      children = children.concat(isParent.reduce((a, b) => {
        return a.concat(getChildren(b, dataList))
      }, []))
    }
    return children
  }
  if (!key) {
    return childrenArray
  }
  return getChildren(key, newData)
}
const _cellClick = (e, key) => {
  if (props.toggleAttributeCell) {
    _iconClick(e, key)
  }
}
const _iconClick = (e, key) => {
  e.stopPropagation()
  let tempShowKeys = [...state.showKeys]
  if (tempShowKeys.includes(key)) {
    tempShowKeys = tempShowKeys.filter(showKey => key !== showKey)
    _this.table.hiddenRows(_this.children[key] || [])
  } else {
    tempShowKeys.push(key)
    const rows = tempShowKeys
      .filter(k => _this.allParentKeys.includes(k) && _this.parents[k].includes(key))
      .reduce((a, b) => {
        return a.concat(_this.simpleChildren[b])
      }, [])
    _this.table.showRows(rows)
  }
  state.showKeys = [...tempShowKeys]
  _updateColumn()
}
const _updateColumn = () => {
		_this.table.setColumnTemplate('__i',(text,record,cIndex) => {
			if (record.__hidden === true) {
				_this.index += 1;
			}
			if (cIndex - _this.index < 0) {
				_this.index = 0;
			}
			return cIndex - _this.index + 1;
		});
		_this.table.setColumnTemplate(props.toggleAttribute,(text,record) => {
			const padding = (_this.parents[record[props.parentAttribute]] || []).length * 10;
			const iconDisplay = _this.allParentKeys.includes(record[props.keyAttribute])
      && _this.children[record[props.keyAttribute]]
      && _this.children[record[props.keyAttribute]].length > 0 ? '' : 'none';
			const transformFlag = state.showKeys.includes(record[props.keyAttribute]);
			return (<span
				class={`${_prefix}-treetable-cell`}
				style={{paddingLeft: `${padding}px`}}
				onClick={e => _cellClick(e, record[props.keyAttribute])}
			>
				<Icon
					onClick={e => _iconClick(e, record[props.keyAttribute])}
					type='Icon-Tree-Fold'
					style={{
						display: iconDisplay,
						transform:  transformFlag ? 'rotate(90deg)' : 'rotate(0deg)',
					}}
				/>
				<span>{text}</span>
			</span>);
		});
	};
// const _renderColumn = (text, record) => {
//   const padding = (_this.parents[record[props.parentAttribute]] || []).length * 10
//   const iconDisplay = _this.allParentKeys.includes(record[props.keyAttribute]) &&
//     _this.children[record[props.keyAttribute]] &&
//     _this.children[record[props.keyAttribute]].length > 0
//     ? ''
//     : 'none'
//   return (<span
//       class='ro-treetable-cell'
//       style={{ paddingLeft: padding }}
//       onClick={e => _cellClick(e, record[props.keyAttribute])}
//     >
//       <Icon
//         onClick={e => _iconClick(e, record[props.keyAttribute])}
//         type="Icon-Tree-Fold"
//         style={{
//           display: iconDisplay,
//           transform: state.showKeys.includes(record[props.keyAttribute]) ? 'rotate(90deg)' : 'rotate(0deg)'
//         }}
//       />
//       <span>{text}</span>
//     </span>)
// }
const _calcDataParent = (dataList) => {
  // 1.将所有没有父节点的数据提取出来
  const newData = []
  const children = {}
  dataList.forEach((d) => {
    if (d[props.parentAttribute] && dataList.map(dl => dl[props.keyAttribute]).includes(d[props.parentAttribute])) {
      _this.allParentKeys.push(d[props.parentAttribute])
      if (!children[d[props.parentAttribute]]) {
        children[d[props.parentAttribute]] = []
      }
      children[d[props.parentAttribute]].push(d)
    } else {
      newData.push(d)
    }
  })
  dataList.forEach((d, index) => {
    if (children[d[props.keyAttribute]]) {
      newData.splice(index + 1, 0, ...children[d[props.keyAttribute]])
    }
  })
  return newData.map(d => ({
    ...d,
    __hidden: !props.expandAll && (_this.parents[d[props.keyAttribute]] || []).length !== 1
  }))
}
const _getParentsData = (key, newData) => {
  const keyArray = []
  const getParent = (parentKey, keyarray, dataList) => {
    const parent = dataList.filter(d => d[props.keyAttribute] === parentKey)[0]
    if (parent && parent[props.parentAttribute]) {
      return getParent(parent[props.parentAttribute],
        keyarray.concat(parent[props.parentAttribute]), dataList)
    }
    return keyarray
  }
  if (key) {
    keyArray.push(key)
  }
  return getParent(key, keyArray, newData)
}
const _expand = (keys) => {
  const tempKeys = (keys && [].concat(keys)) || []
  if (tempKeys.length === 0) {
    // 展开所有
    _this.table.showRows(_this.newData)
    state.showKeys = [..._this.allParentKeys]
    _updateColumn()
  } else {
    // 计算需要展开的数据
    const allShowKeys = tempKeys
      .reduce((a, b) => a.concat(_this.parents[b]), tempKeys)
      .filter(k => _this.allParentKeys.includes(k))
    const rows = allShowKeys.reduce((a, b) => {
      return a.concat((_this.simpleChildren[b] || []))
    }, [])
    _this.table.showRows(rows)
    state.showKeys = [...new Set([...state.showKeys].concat(allShowKeys))]
    _updateColumn()
  }
}
const _collapse = (keys) => {
  const tempKeys = (keys && [].concat(keys)) || []
  if (tempKeys.length === 0) {
    // 收起所有
    _this.table.hiddenRows(_this.newData
      .filter(d => (_this.parents[d[props.keyAttribute]] || []).length !== 1))
    state.showKeys = []
    _updateColumn()
  } else {
    const tempHiddenKeys = [...state.showKeys].filter(k => tempKeys.includes(k))
    const rows = tempHiddenKeys.reduce((a, b) => {
      return a.concat((_this.children[b] || []))
    }, [])
    _this.table.hiddenRows(rows)
    state.showKeys = [...state.showKeys].filter(k => !tempKeys.includes(k))
    _updateColumn()
  }
}
const _setDefaultData = (cb) => {
  if (props.expandAll) {
    state.showKeys = [..._this.allParentKeys]
    cb && cb()
    _updateColumn()
  } else {
    state.showKeys = []
    cb && cb()
    _updateColumn()
  }
}

const _dataReady = (table) => {
  _this.table = table
  // 重置数据
  _this.simpleChildren = {}
  _this.children = {}
  _this.parents = {}
  const tempTable = table
  // 获取列表数据
  // 给列表的第一列增加图标
  const dataList = table.getData()
  // 计算所有节点的父节点
  dataList.forEach((d) => {
    _this.parents[d[props.keyAttribute]] =
          _clearParentData(_getParentsData(d[props.keyAttribute], dataList), dataList)
  })
  _this.newData = _calcDataParent(dataList)
  // 计算数据的层级关系
  // 计算所有节点的子节点
  dataList.forEach((d) => {
    _this.simpleChildren[d[props.keyAttribute]] =
        dataList.filter(data => data[props.parentAttribute] === d[props.keyAttribute])
    _this.children[d[props.keyAttribute]] = _getChildrenData(d[props.keyAttribute], dataList)
  })
  _setDefaultData(() => {
    tempTable.setData(_this.newData, () => {
      props.dataReady && props.dataReady({ ...tempTable, expand: _expand, collapse: _collapse })
    })
  })
}

const _clearParentData = (clearData, dataList) => {
  // 1.清除无效的父节点数据
  const allKeys = dataList.map(d => d[props.keyAttribute])
  // console.log(clearData, dataList, clearData.filter(d => allKeys.includes(d)));
  return clearData.filter(d => allKeys.includes(d))
}

const render = () => {
  return (<div>
      <DataTable
        {...filterProps({ ...props, ...attrs }, ['dataReady', '_formReady'])}
        dataReady={_dataReady}
        formReady={_formReady}
      />
    </div>)
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
