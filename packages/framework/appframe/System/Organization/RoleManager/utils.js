function f1(valueObj, len) {
	const objKeys = Object.keys(valueObj)
	let flag = true
	for (let i = 0; i < objKeys.length; i++) {
		if (valueObj[objKeys[i]] !== len) {
			flag = false;
			break
		}
	}
	if (flag) {
		return {indeterminate: '', rw: '*'}
	}
	let flag2 = true
	for (let i = 0; i < objKeys.length; i++) {
		if (valueObj[objKeys[i]] !== 0) {
			flag2 = false;
			break
		}
	}
	if (flag2) {
		return {indeterminate: '', rw: ''}
	}
	const result = {indeterminate: '', rw: ''}
	for (let i = 0; i < objKeys.length; i++) {
		valueObj[objKeys[i]] !== len
			? result.indeterminate += objKeys[i]
			: result.rw += objKeys[i]
	}
	return result
}

const initStatus = (data) => {
	if (data.children && data.children.length) {
		const tempValue = data.children.map((item) => initStatus(item))
			.reduce((pre, cur) => {
				const str = removeComma(cur.value.rw);
				(str.includes('c') || str.includes('*')) && (pre.c += 1);
				(str.includes('r') || str.includes('*')) && (pre.r += 1);
				(str.includes('u') || str.includes('*')) && (pre.u += 1);
				(str.includes('d') || str.includes('*')) && (pre.d += 1);
				(str.includes('i') || str.includes('*')) && (pre.i += 1)
				return pre
			}, {
				c: 0, r: 0, u: 0, d: 0, i: 0
			})
		const ret = f1(tempValue, data.children.length)
		data.value.indeterminate = ret.indeterminate
		data.value.rw = ret.rw
	}
	return data
}
const appendProperties = (data, level = 0, rank = '', indeterminate = '') => {
	!level && console.log('xrk: ', data)
	return data.map((item, index) => {
		const temp = index > 9 ? index : `0${index}`
		let afterData = {
			...item,
			value: {
				...item.value, level, indeterminate, rank: `${rank}${level}&${temp}`
			}
		}
		if (item.children && item.children.length > 0) {
			const nextRank = afterData.value.rank
			afterData = {
				...afterData,
				children: appendProperties(afterData.children, level + 1, `${nextRank}-`, indeterminate)
			}
		}
		return afterData
	})
}

const sortRW = (pre, active, flag = false) => {
	const template = {
		c: 0, r: 1, u: 2, d: 3, i: 4
	}
	const _pre = pre ? pre.replace(/[,]/g, '') : ''
	if (_pre) {
		if (_pre.includes(active)) {
			return !flag ? _pre.replace(active, '') : pre
		}
		const result = _pre + active
		// 根据模板获取权重
		const strArray = result.split('')
		return strArray.sort((a, b) => template[a] - template[b]).join('').replace(/[,]/g, '')
	}
	return active
}

const removeComma = (str) => str ? str.replace(/[,]/g, '') : ''

const getFlatData = (data, result = []) => {
	data.forEach((each) => {
		if (each.value) {
			result.push(each.value)
		}
		if (each.children && each.children.length > 0) {
			getFlatData(each.children, result)
		}
	})
	return result
}

const splitRanks = (ranks) => ranks.split('&').reduce((pre, cur, index, arr) => {
	const isLast = index + 1 !== arr.length
	pre.length > 0 ? pre.push(`${pre[pre.length - 1]}${cur}${isLast ? '&' : ''}`) : pre.push(`${cur}&`)
	return pre
}, []).reverse()

const getSelectedRanks = (target, allRanks) => {
	const originFits = splitRanks(target)
	let bottom = [];
	const top = []
	originFits.forEach((each, index) => {
		if (index > 0) {
			const temp = allRanks.filter((fit) => fit.length === each.length + 2 && fit.includes(each))
			temp.length > 0 && top.push(temp)
		} else {
			bottom = (allRanks.filter((fit) => fit.includes(each)))
		}
	})
	return {bottom, top}
}

const getAllRanks = (data) => data.map((item) => item.rank)

const _setCheckBox = (item) => {
	if (item.rw) {
		if (item.rw !== '*') {
			return item.rw.includes(',') ? item.rw.split(',') : item.rw.split('')
		}
		return ['c', 'r', 'u', 'd', 'i']
	}
	return []
}

const getTreeData = (treeData, selectedData, selectedRanks) => treeData.map((item) => {
	if (selectedRanks.includes(item.value.rank)) {
		if (item.children && item.children.length > 0) {
			return {
				...item,
				value: selectedData.filter((fit) => fit.rank === item.value.rank)[0],
				children: getTreeData(item.children, selectedData, selectedRanks)
			}
		}
		return {
			...item,
			value: selectedData.filter((fit) => fit.rank === item.value.rank)[0]
		}
	}
	if (item.children && item.children.length > 0) {
		return {
			...item,
			children: getTreeData(item.children, selectedData, selectedRanks)
		}
	}
	return item
})

const resetRWB = (data, keys, checks, targte) => {
	let preCheck = '';
	let activeSta = ''
	const RWBData = data.map((item) => {
		if (keys.includes(item.rank)) {
			if (item.rank === targte) {
				preCheck = item.rw || ''
				activeSta = item.rw !== '*' ? minusChecks(removeComma(item.rw), removeComma(checks)) : checks
			}
			let te = '';
			let
				half = false
			if (activeSta.flag) {
				te = item.rw !== '*' ? sortRW(item.rw, activeSta.activeCheck, activeSta.flag) : '*'
				half = item.indeterminate && item.indeterminate.includes(activeSta.activeCheck)
					? item.indeterminate.replace(activeSta.activeCheck, '')
					: item.indeterminate
			} else {
				te = item.rw !== '*' ? item.rw.replace(activeSta.activeCheck, '') : 'crudi'.replace(activeSta.activeCheck, '')
				half = item.indeterminate
			}
			return {...item, rw: te, indeterminate: half}
		}
		return item
	})
	return {preCheck, RWBData}
}

function minusChecks(str1, str2) {
	let flag = false;
	let
		activeCheck = ''
	if (!str1 || !str2) {
		if (!str1) {
			flag = true
		}
		return {activeCheck: str1 || str2, flag}
	}
	let firstStr = '';
	let secondStr = '';
	const obj = {}
	if (str1.length > str2.length) {
		firstStr = str2
		secondStr = str1
	} else {
		firstStr = str1
		secondStr = str2
		flag = true
	}
	for (let i = 0; i < firstStr.length; i++) {
		obj[firstStr[i]] = 1
	}
	for (let j = 0; j < secondStr.length; j++) {
		if (!obj[secondStr[j]]) {
			obj[secondStr[j]] = 1
			activeCheck = secondStr[j]
		}
	}
	return {activeCheck, flag}
}

const targetRanks = (ranks) => {
	if (!ranks.includes('-')) {
		return [].concat(ranks)
	}
	return ranks.split('-').reduce((pre, cur) => {
		pre.length > 0 ? pre.push(`${pre[pre.length - 1]}-${cur}`) : pre.push(cur)
		return pre
	}, []).reverse().slice(1)
}

const getIndeterminate = (pre, acSta, status) => {
	if (pre) {
		return pre.replace(acSta.activeCheck, '')
	}
	return false
}

const resetRWT = (data, keys, target, activeStatus) => {
	const perTarget = targetRanks(target);
	const keysArr = []
	let finalNodes = data.filter((fit) => perTarget.includes(fit.rank))
	for (let i = 0; i < keys.length; i++) {
		const temp = data.filter((fit) => keys[i].includes(fit.rank))
		for (let j = 0; j < temp.length; j++) {
			const RW = temp[j].rw || ''
			if (activeStatus.flag) {
				// 选中操作，是否有未选中的项
				if (!RW.includes(activeStatus.activeCheck)) {
					keysArr.push('half')
					break
				}
				j === temp.length - 1 && keysArr.push('all')
			} else {
				//  取消操作，是否有选中项
				if (RW.includes(activeStatus.activeCheck)) {
					keysArr.push('half')
					break
				}
				j === temp.length - 1 && keysArr.push('none')
			}
		}
	}
	keysArr.pop()
	finalNodes = finalNodes.reverse().map((item, index) => {
		const RW = item.rw || ''
		if (keysArr[index] !== 'half') {
			return {
				...item,
				rw: activeStatus.flag ? sortRW(RW, activeStatus.activeCheck) : RW.replace(activeStatus.activeCheck, ''),
				indeterminate: getIndeterminate(item.indeterminate, activeStatus, keysArr[index])
			}
		}
		return {
			...item,
			indeterminate: item.indeterminate
				? item.indeterminate.includes(activeStatus.activeCheck)
					? item.indeterminate
					: sortRW(item.indeterminate, activeStatus.activeCheck)
				: activeStatus.activeCheck,
			rw: RW.replace(activeStatus.activeCheck, '')
		}
	})
	return finalNodes
}

const resetRWProp = (treeData, flatData, ranks, checks, targte) => {
	const rwb_data = resetRWB(flatData, ranks, checks, targte)
	const finalData = getTreeData(treeData, selectedNodes, selectedRanks)
	return {
		selectedList: [],
		dataSource: finalData
	}
}

export {
	getFlatData, appendProperties, _setCheckBox, resetRWProp,
	getSelectedRanks, getAllRanks, initStatus
}
