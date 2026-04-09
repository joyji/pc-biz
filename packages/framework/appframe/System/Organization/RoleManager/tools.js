function randomString(n) {
	const str = 'abcdefghijklmnopqrstuvwxyz9876543210'
	let tmp = ''
	let i = 0
	const l = str.length
	for (i = 0; i < n; i++) {
		tmp += str.charAt(Math.floor(Math.random() * l))
	}
	return tmp
}

const removeComma = (str) => str ? str.replace(/[,]/g, '') : ''

const minusChecks = (str1, str2) => {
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

const calcProp = (obj, len, name) => {
	const valueObj = obj.all_check
	const valueObj2 = obj.half_check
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
	let flag2 = true;
	let
		flag3 = true
	for (let i = 0; i < objKeys.length; i++) {
		if (valueObj[objKeys[i]] !== 0) {
			flag2 = false;
			break
		}
	}
	for (let i = 0; i < objKeys.length; i++) {
		if (valueObj2[objKeys[i]] !== 0) {
			flag3 = false;
			break
		}
	}
	if (flag2 && flag3) {
		return {indeterminate: '', rw: ''}
	}
	const result = {indeterminate: '', rw: []}
	for (let i = 0; i < objKeys.length; i++) {
		if (valueObj[objKeys[i]] < len && valueObj[objKeys[i]] > 0) {
			result.indeterminate += objKeys[i]
		}
		if (obj.half_check[objKeys[i]]) {
			// console.log(obj.half_check,);
			result.indeterminate += objKeys[i]
		}
		if (valueObj[objKeys[i]] === len) {
			result.rw.push(objKeys[i])
		}
	}
	return {...result, rw: result.rw.join(',')}
}

const initialData = (data) => {
	if (data.children && data.children.length) {
		const tempValue = data.children.map((item) => initialData(item))
			.reduce((pre, cur) => {
				const str = removeComma(cur.value.rw);
				(str.includes('c') || str.includes('*')) && (pre.all_check.c = pre.all_check.c + 1);
				(str.includes('r') || str.includes('*')) && (pre.all_check.r = pre.all_check.r + 1);
				(str.includes('u') || str.includes('*')) && (pre.all_check.u = pre.all_check.u + 1);
				(str.includes('d') || str.includes('*')) && (pre.all_check.d = pre.all_check.d + 1);
				(str.includes('i') || str.includes('*')) && (pre.all_check.i = pre.all_check.i + 1)
				if (cur.value.indeterminate) {
					cur.value.indeterminate.includes('c') && (pre.half_check.c = pre.half_check.c + 1)
					cur.value.indeterminate.includes('r') && (pre.half_check.r = pre.half_check.r + 1)
					cur.value.indeterminate.includes('u') && (pre.half_check.u = pre.half_check.u + 1)
					cur.value.indeterminate.includes('d') && (pre.half_check.d = pre.half_check.d + 1)
					cur.value.indeterminate.includes('i') && (pre.half_check.i = pre.half_check.i + 1)
				}
				return pre
			}, {
				all_check: {
					c: 0, r: 0, u: 0, d: 0, i: 0
				},
				half_check: {
					c: 0, r: 0, u: 0, d: 0, i: 0
				}
			})
		const ret = calcProp(tempValue, data.children.length, data.value.name)
		data.value.indeterminate = ret.indeterminate
		data.value.rw = ret.rw
		!data.value.rank && (data.value.rank = randomString(7))
	} else {
		!data.value.rank && (data.value.rank = randomString(7))
		data.value.indeterminate = ''
	}
	return data
}

const setCheckBox = (item) => {
	if (item.rw) {
		if (item.rw !== '*') {
			return item.rw.includes(',') ? item.rw.split(',') : item.rw.split('')
		}
		return ['c', 'r', 'u', 'd', 'i']
	}
	return []
}

const sortRW = (pre, active, flag = false) => {
	const preRW = pre !== '*' ? pre : 'c,r,u,d,i'
	const template = {
		c: 0, r: 1, u: 2, d: 3, i: 4
	}
	const _pre = preRW ? preRW.replace(/[,]/g, '') : ''
	if (_pre) {
		if (_pre.includes(active)) {
			if (!flag) {
				return !flag && _pre.replace(active, '')
			}
			return preRW === 'c,r,u,d,i' ? '*' : preRW
		}
		const result = _pre + active
		// 根据模板获取权重
		const strArray = result.split('')
		return strArray.sort((a, b) => template[a] - template[b]).join(',')
	}
	return active
}

const getCheckedNode = (data, result = []) => {
	if (data.children && data.children.length) {
		data.children.forEach((child) => getCheckedNode(child, result))
		data.value.rw && result.push(data.value)
	} else {
		data.value.rw && result.push(data.value)
	}
	return result
}

const updateDataSource = (data, activeKey, checked, targetObj, flag = false) => {
	if (data.value.rank === activeKey) {
		if (data.children) {
			data.children.map((item) => updateDataSource(item, activeKey, checked, targetObj, true))
		}
		data.value.rw = checked.join(',')
		if (targetObj.flag && data.value.indeterminate.includes(targetObj.activeCheck)) {
			data.value.indeterminate = data.value.indeterminate.replace(targetObj.activeCheck, '')
		}
	} else {
		if (data.children) {
			data.children.map((item) => updateDataSource(item, activeKey, checked, targetObj, flag))
		}
		if (flag) {
			data.value.rw = sortRW(data.value.rw, targetObj.activeCheck, targetObj.flag)
			if (targetObj.flag && data.value.indeterminate.includes(targetObj.activeCheck)) {
				data.value.indeterminate = data.value.indeterminate.replace(targetObj.activeCheck, '')
			}
		}
	}
	return data
}

export {
	initialData, setCheckBox, updateDataSource, minusChecks, removeComma, getCheckedNode
}
