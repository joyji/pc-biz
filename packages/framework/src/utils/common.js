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
export function param(obj, encode) {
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

export function parseParam(obj, encode) {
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

export default {
	cloneDeep,
	groupBy,
	forEach,
	sum,
	param,
	mergeObjs,
	addScript,
	parseParam,
	debounce
}
