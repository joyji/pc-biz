const resetData = (value, tabKey = 'tab8') => {
  const type = Object.prototype.toString.call(value).slice(8, -1)
  if (type === 'Array') {
    return { tabKey, children: value.map((item) => resetData(item, tabKey.concat('8'))) }
  } if (value.children && type === 'Object') {
    return { ...value, tabKey, children: value.children.map((items) => resetData(items, tabKey.concat('8'))) }
  }
  return { ...value, tabKey }
}

const depthFirstForFlat = (value) => value.map((items) => {
  if (items.children) {
    return [].concat(items).concat(...depthFirstForFlat(items.children))
  }
  return items
})

const getDepthName = (data, sortCode, retArr = []) => {
  let ret
  if (data.children) {
    ret = data.children.filter((fit) => sortCode.indexOf(fit.sortCode) === 0)
    retArr.push(ret[0].name)
    return getDepthName(ret[0], sortCode, retArr)
  }
  // retArr.push(data.name);
  return retArr
}

export const getValue = (value = '') => {
  try {
    value = JSON.parse(value);
    if (value.hasOwnProperty('nameAddress')) return value.detailAddress ? value.nameAddress + '，'+ value.detailAddress : value.nameAddress;
    return value.address
  } catch (err) {
    return value;
  }
};

export const restructureData = (data) => data && resetData(data)

export const flatData = (data) => data && depthFirstForFlat(data.children).reduce((ret, cur) => [].concat(ret).concat(cur))

export const getPreTabKey = (curTabKey) => {
  switch (curTabKey) {
    case 'tab88888': return 'tab8888'
    case 'tab8888': return 'tab888'
    case 'tab888': return 'tab88'
    case 'tab88': return 'tab8'
    default:
      return null
  }
}

export const getDetailAddressKey = (length) => {
  switch (length) {
    case 1: return 'tab88'
    case 2: return 'tab888'
    case 3: return 'tab8888'
    default:
      return null
  }
}

export const resetTabPanes = (panes, targetKey) => {
  const key = panes.length > 1 && panes[0].key === 'tab' && targetKey === panes[1].key ? 'tab' : null
  if (targetKey === 'tab8888') {
    return {
      activeKey: key || 'tab888',
      panes: panes.filter((item) => item.key !== 'tab8888' || item.key === 'tab')
    }
  } if (targetKey === 'tab888') {
    return {
      activeKey: key || 'tab88',
      panes: panes.filter((item) => (!['tab8888', 'tab888'].includes(item.key) || item.key === 'tab'))
    }
  } if (targetKey === 'tab88') {
    return {
      activeKey: key || 'tab8',
      panes: panes.filter((item) => item.key === 'tab8' || item.key === 'tab')
    }
  }
  return {
    activeKey: key || 'tab8',
    panes: panes.filter((item) => item.key === 'tab8' || item.key === 'tab')
  }
}

export const getAddressName = (data, value) => !value.children && getDepthName(data, value.sortCode)

export const fuzzySearch = (data, searchKey) => searchKey && data.filter((fit) => fit.name.match(new RegExp(searchKey)))
