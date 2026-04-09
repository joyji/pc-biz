export const filter = (obj, str) => {
  const tempObj = { ...obj };
  let arr = str;
  if (!Array.isArray(arr)) {
    arr = str.split(".").filter((i) => !!i);
  }
  if (arr.length === 1) {
    delete tempObj[arr[0]];
    return tempObj;
  }
  const field = arr.splice(0, 1);
  return filter(tempObj[field], arr);
};

export const filterProps = (obj, propNames) => {
  const objTmp = { ...obj };
  if (Array.isArray(propNames)) {
    propNames.forEach((item) => {
      delete objTmp[item];
    });
  } else {
    delete objTmp[propNames];
  }
  return objTmp;
};

export const changeDecimal = (n, dicimal) => {
  let fn = parseFloat(n);
  let dici = parseInt(dicimal, 10);
  if (isNaN(fn) || isNaN(dici)) {
    // eslint-disable-line
    console.log("function:changeDecimal->parameter error");
    return false;
  }
  dici = Math.pow(10, dici); // eslint-disable-line
  fn = Math.round(fn * dici) / dici;
  return fn;
};

export const shallowComparison = (obj1, obj2) => {
  if (!obj1 || !obj2) {
    return false;
  }
  let result = false;
  const key1 = Object.keys(obj1),
    key2 = Object.keys(obj2);
  if (key1.length !== key2.length) {
    return !result;
  }
  try {
    key1.forEach((each) => {
      if (obj1[each] !== obj2[each] && (obj1[each] || obj2[each])) {
        throw new Error("over");
      }
    });
  } catch (e) {
    result = true;
  }
  return result;
};

export const comparisonEditTable = (preData, curData, majorKey) => {
  if (!curData.length) {
    return false;
  }
  let result = false;
  try {
    curData.forEach((each) => {
      const original = preData.filter(
        (fit) => fit[majorKey] === each[majorKey]
      );
      if (!original[0]) {
        throw new Error("over");
      }
      if (shallowComparison(original[0], each)) {
        throw new Error("over");
      }
    });
  } catch (e) {
    result = true;
  }
  return result;
};

export const structNewData = (preData, cur, majorKey) => {
  if (!preData.length) {
    return preData.concat(cur);
  }
  return preData.map((item) => {
    if (item[majorKey] === cur[majorKey]) {
      return cur;
    }
    return item;
  });
};

export const getValue = (data = {}, fields = "", defaultValue) => {
  return fields.split(".").reduce((a, b) => (a && a[b]) || defaultValue, data);
};
//比较相等
const is = (x, y) => {
  if (x === y) {
    return x !== 0 || y !== 0 || 1 / x === 1 / y;
  } else {
    // eslint-disable-next-line no-self-compare
    return x !== x && y !== y;
  }
};
export const shallowEqual = (objA, objB) => {
  const hasOwnProperty = Object.prototype.hasOwnProperty;
  if (is(objA, objB)) {
    return true;
  }

  if (
    typeof objA !== "object" ||
    objA === null ||
    typeof objB !== "object" ||
    objB === null
  ) {
    return false;
  }

  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);

  if (keysA.length !== keysB.length) {
    return false;
  }

  // eslint-disable-next-line no-plusplus
  for (let i = 0; i < keysA.length; i++) {
    if (
      !hasOwnProperty.call(objB, keysA[i]) ||
      !is(objA[keysA[i]], objB[keysA[i]])
    ) {
      return false;
    }
  }

  return true;
};
export const deepEqual = (object1, object2) => {
  const keys1 = Object.keys(object1);
  const keys2 = Object.keys(object2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (let index = 0; index < keys1.length; index++) {
    const val1 = object1[keys1[index]];
    const val2 = object2[keys2[index]];
    const areObjects = isObject(val1) && isObject(val2);
    if (
      (areObjects && !deepEqual(val1, val2)) ||
      (!areObjects && val1 !== val2)
    ) {
      return false;
    }
  }
  return true;
};
const isObject = (object) => {
  return object != null && typeof object === "object";
};
