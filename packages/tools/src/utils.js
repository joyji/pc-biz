export function cloneDeep(initialObj) {
	if (typeof initialObj !== 'object') {
		return initialObj
	}
	const obj = {}
	for (const key in initialObj) {
		if (typeof initialObj[key] === 'object') {
			if (Array.isArray(initialObj[key])) {
				// 数组
				obj[key] = initialObj[key].map((item) => cloneDeep(item))
			} else {
				// 普通对象
				obj[key] = cloneDeep(initialObj[key])
			}
		} else if (typeof initialObj[key] === 'function') {
			// 方法
			obj[key] = initialObj[key].bind(obj)
		} else {
			// 基本数据类型
			obj[key] = initialObj[key]
		}
	}
	return obj
}

// 替换lodash的groupBy方法
export function groupBy(array, key) {
	return array.reduce((result, currentValue) => {
		(result[currentValue[key]] = result[currentValue[key]] || []).push(currentValue);
		return result;
	}, {});
}

// 替换lodash的forEach方法，支持数组和对象的遍历
export function forEach(collection, callback) {
	if (Array.isArray(collection)) {
		for (let i = 0; i < collection.length; i++) {
			callback(collection[i], i, collection);
		}
	} else {
		for (const key in collection) {
			if (Object.prototype.hasOwnProperty.call(collection, key)) {
				callback(collection[key], key, collection);
			}
		}
	}
}

// 替换lodash的sum方法
export function sum(array) {
	return array.reduce((acc, val) => acc + val, 0);
}

export function mergeObjs(def, obj) {
	if (!obj) {
		return def
	} else if (!def) {
		return obj
	}
	for (const i in obj) {
		// 是否是对象
		if (obj[i] != null && obj[i].constructor === Object) {
			def[i] = mergeObjs(def[i], obj[i])
		} else if (obj[i] != null && obj[i].constructor === Array && obj[i].length > 0) {
			// 如果是数组, 简单类型可以直接拼接.  对象类型需要递归，继续遍历.
			def[i] = mergeObjs(def[i], obj[i])
		} else {
			def[i] = obj[i]
		}
	}
	return def
}

// 替换jquery param方法
export function param(obj, encode = true) {
	let queryString = ''

	for (const key in obj) {
		if (Object.prototype.hasOwnProperty.call(obj, key)) {
			let value = obj[key];
			if (encode) {
				value = encodeURIComponent(value);
			}
			queryString += key + '=' + value + '&';
		}
	}
	return queryString.slice(0, -1); // 去掉最后一个多余的"&"符号
}

export function parseParam(obj, encode = true) {
	return param(obj, encode)
}

export function addScript(url, callback) {
	// 创建 script 元素
	const script = document.createElement('script');
	script.src = url;
	script.setAttribute('defer', 'defer');

	// 监听 script 的加载和执行状态
	script.onload = () => {
		callback && callback();
	};
	script.onerror = () => {
		console.error(`Failed to load script: ${url}`);
	};

	// 在 body 中添加 script 标签
	document.body.appendChild(script);
}

/**
 * @desc 函数防抖
 * @param func 目标函数
 * @param wait 延迟执行毫秒数
 * @param immediate true - 立即执行， false - 延迟执行
 */
export function debounce(fn, delay, immediate = true) {  
	let timer;  
	return function() {  
	  const context = this;  
	  const args = arguments;  
	  if (immediate && !timer) {  
		// 如果设置为立即执行且没有计时器，则立即执行函数  
		fn.apply(context, args);  
	  }  
	  // 清除之前的计时器（如果存在）  
	  if (timer) clearTimeout(timer);  
	  // 设置新的计时器  
	  timer = setTimeout(function() {  
		// 如果不是立即执行或计时器已过期，则执行函数  
		if (!immediate) {  
		  fn.apply(context, args);  
		}  
		// 清除计时器引用，避免内存泄漏  
		timer = null;  
	  }, delay);  
	};  
  }


// 是否为数组
export const isArray = value => {
	const _isArray =
		Array.isArray || (_arg => Object.prototype.toString.call(_arg) === '[object Array]')
	return _isArray(value)
}

export const isObject = val => val !== null && typeof val === 'object';

// 是否为空
export const isEmpty = value => {
	if (value === null || value === undefined) return true
	if (typeof value === 'string' && value === '') return true
	if (isObject(value)) return Object.keys(value).length === 0
	if (isArray(value)) return value.length === 0

	return false
}

// 是否为字符串
export const isString = value => {
	return Object.prototype.toString.call(value) === '[object String]'
}

// 是否为数字
export const isNumber = value => {
	return typeof value === 'number' && !isNaN(value)
}


export function getUid() {
	const random = () => {
		return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
	}
	return (
		random() +
		random() +
		'-' +
		random() +
		'-' +
		random() +
		'-' +
		random() +
		'-' +
		random() +
		random() +
		random()
	)
}

// 格式化日期
export function formatDate(date, fmt) { // author: meizz
	const o = {
	  'M+': date.getMonth() + 1, // 月份
	  'd+': date.getDate(), // 日
	  'h+': date.getHours(), // 小时
	  'm+': date.getMinutes(), // 分
	  's+': date.getSeconds(), // 秒
	  'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
	  S: date.getMilliseconds() // 毫秒
	}
	if (/(y+)/.test(fmt)) {
	  fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
	}
	for (const k in o) {
	  if (new RegExp('(' + k + ')').test(fmt)) {
		fmt = fmt.replace(RegExp.$1, (RegExp.$1.length === 1) ? (o[k]) : (('00' + o[k]).substr(('' + o[k]).length)))
	  }
	}
	return fmt
  }


export const parseUrl = () => {
	const hash = window.location.hash;
	let paramStr = '';
	let param = {};
	try {
	  paramStr = decodeURIComponent(atob(hash.split('?')[1]));
	  param = (paramStr && JSON.parse(paramStr)) || {};
	} catch (e) {
	  console.log(langData.base.appframe.common.browserParmException, e)
	}
	return param.__id;
}
//树形图数据结构转换
export const fmtTreeData=(dataSource) =>{
	return dataSource.map(item => transformItem(item));
}

const transformItem=(item) => {
	return {
		...item.value,
		children: item.children ? item.children.map(child => transformItem(child)) : [] // 递归处理子节点
	};
} 
export default {
	cloneDeep,
	groupBy,
	forEach,
	sum,
	param,
	mergeObjs,
	addScript,
	parseParam,
	debounce,
	isArray,
	isEmpty,
	isString,
	isNumber,
	getUid,
	formatDate,
	parseUrl,
	fmtTreeData
}
