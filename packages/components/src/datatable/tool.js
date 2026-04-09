import { cache } from "@amix/tools";
import * as rest from '../rest';
import axios from 'axios';

/**
 列表导出并上传到服务器
 @param dataFormId 需导出的模版ID
 @param index
 @param tempSize
 @param tempParams objectId objectType 业务关联对象和类型
 @param cb
 @return (flag, content) 成功时(true, 文件实体) ; 失败时(false, 失败信息)
 */
const loadExport = async (dataFormId, index, tempSize, tempParams, cb) => {
	const param = '1=1';
	const sort = '1=1';

	const reqURL = rest.getRequestURL(`/export/upload/excel/${dataFormId}/${param}/${sort}/${index}-${tempSize}`);

	try {
		const response = await axios.post(reqURL, tempParams, {
			withCredentials: true,
			headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				'X-SESSION-TOKEN': cache.getSessionId()
			}
		})
		if (response?.data) {
			cb && cb(true, response.data);
		}
	} catch (error) {
		cb && cb(false, error);
	}
};

const _checkInter = (num) => {
  if (!num) {
    return num === 0
  }
  return true
}
const calcMergeData = (d, data, key, col) => {
  let count = 0
  const proprty = col || key
  for (let i = 0; i < data.length; i++) {
    if (data[i][proprty] === d[proprty]) {
      // 计算重复数据的条数
      count += 1
      if (i === data.length - 1) {
        // 如果是最后一条则需要返回数据
        return {
          rowSpan: count
        }
      }
    } else {
      return {
        rowSpan: count
      }
    }
  }
}
const calcMerge = (data, key) => {
  let count = 0
  return data.map((d, index) => {
    count += 1
    // 跳过重复的数据
    if (count > 0) {
      count = 1
      const result = calcMergeData(d, [...data].splice(index, [...data].length - index), key)
      // 设置跳过的数量
      count -= result.rowSpan
      return result
    }
    return {
      rowSpan: 0
    }
  })
}
const calcMegeFunc = (data, key, col) => {
  let count = 0
  return data.map((d, index) => {
    if (index + 1 > count) {
      const result = calcMergeData(d, [...data].splice(index, [...data].length - index), key, col)
      count = index + result.rowSpan
      return result
    }
    return { rowSpan: 0 }
  })
}
const formatDate = (value) => value.map((item) => ({
  ...item
  // createdTime:item.createdTime&&item.createdTime.split(' ')[0],
}))
const _getMultiSelectTreeDataMap = (dataSource) => {
  const dataMap = {}
  const deepCopy = (source) => {
    const target = Array.isArray(source) ? [] : {}
    for (const k in source) {
      if (typeof source[k] === 'object') {
        target[k] = deepCopy(source[k])
      } else {
        target[k] = source[k]
      }
    }
    return target
  }
  deepCopy(dataSource).forEach((item) => {
    dataMap[item.id] = item
  })
  for (const id in dataMap) {
    const item = dataMap[id]
    const children = dataSource.filter((dt) => dt.id.includes(item.id)).filter((fit) => fit.id !== item.id)
    item.childrenArr = children
    item.childrenKeys = children.map((fit) => fit.__key)
  }
  return dataMap
}
const _multiSelectInnerData = (flag, dataMap, operateRowKeys, {
  tempSelectedRowKeys, tempSelectedRows, selectedRowKeys, selectedRows
}) => {
  const addParentSelect = (parent) => {
    if (parent.childrenKeys.every((pat) => tempSelectedRowKeys.includes(pat))) {
      tempSelectedRowKeys = [...new Set(tempSelectedRowKeys.concat(parent.__key))]
      tempSelectedRows = [...new Set(tempSelectedRows.concat(parent))]
    }
    const ancestor = dataMap[parent.parentMenu]
    ancestor && addParentSelect(ancestor)
  }
  const cancelParentSelect = (parent, key) => {
    if (parent.childrenKeys.includes(key)) {
      tempSelectedRowKeys = tempSelectedRowKeys.filter((fit) => (fit !== parent.__key))
      tempSelectedRows = tempSelectedRows.filter((fit) => (fit.__key !== parent.__key))
    }
    const ancestor = dataMap[parent.parentMenu]
    ancestor && cancelParentSelect(ancestor, key)
  }
  if (flag) {
    for (const key in dataMap) {
      const item = dataMap[key]
      if (item.__key === operateRowKeys) {
        // 选中的是父级
        if (item.childrenArr.length) {
          tempSelectedRowKeys = [...new Set(tempSelectedRowKeys.concat(item.childrenKeys))]
          tempSelectedRows = [...new Set(tempSelectedRows.concat(item.childrenArr))]
          const parent = dataMap[item.parentMenu]
          parent && addParentSelect(parent)
        } else {
          // 选中的是子级
          const parent = dataMap[item.parentMenu]
          parent && addParentSelect(parent)
        }
      }
    }
  } else {
    for (const key in dataMap) {
      const item = dataMap[key]
      if (item.__key === operateRowKeys) {
        // 取消的是父级
        if (item.childrenArr.length) {
          tempSelectedRowKeys = selectedRowKeys.filter((fit) => !item.childrenKeys.includes(fit)).filter((fit) => fit !== operateRowKeys)
          tempSelectedRows = selectedRows.filter((fit) => !item.childrenKeys.includes(fit.__key)).filter((fit) => fit.__key !== operateRowKeys)
          const parent = dataMap[item.parentMenu]
          parent && cancelParentSelect(parent, operateRowKeys)
        } else {
          // 取消的是子级
          const parent = dataMap[item.parentMenu]
          parent && cancelParentSelect(parent, operateRowKeys)
        }
      }
    }
  }
  return {
    tempSelectedRowKeys,
    tempSelectedRows
  }
}
export {
  loadExport,
  _checkInter,
  calcMerge,
  calcMergeData,
  calcMegeFunc,
  formatDate,
  _getMultiSelectTreeDataMap,
  _multiSelectInnerData
}
