const bodyFucs = {};

/**
 * @desc 函数防抖
 * @param func 目标函数
 * @param delay 延迟执行毫秒数
 */
export const debounce = (func, delay) => {
  let timerId;

  return (...args) => {
    clearTimeout(timerId);

    timerId = setTimeout(() => {
      func.apply(null, args);
    }, delay);
  };
};

//该方法将在下个打版本废弃，建议使用addResizeListener
export const addOnResize = (fuc, flag = false) => {
  window.addEventListener("resize", !flag ? fuc : debounce(fuc, 150));
  return () => {
    window.removeEventListener("resize", fuc);
  };
};
//如无必要请不要使用该方法，以免带来性能影响，如果不考虑兼容IE请使用addResizeListenerForDom方法
export const addResizeListener = (id, fuc, flag = false) => {
  let resize;
  if (id && !resizeFunc[id]) {
    resizeFunc[id] = fuc;
  }
  if (window.onresize) {
    resize = window.onresize;
  }
  if (flag) {
    window.onresize = debounce(() => {
      if (resize) {
        resize();
      }
      Object.keys(resizeFunc).forEach((item) => {
        resizeFunc[id]();
      });
    }, 150);
  } else {
    window.onresize = () => {
      if (resize) {
        resize();
      }
      Object.keys(resizeFunc).forEach((item) => {
        resizeFunc[id]();
      });
    };
  }
  return () => delete resizeFunc[id];
};
//节流中......
export const addResizeListenerForDom = (doms, func) => {
  let domArr = Array.isArray(doms) ? doms : [].concat(doms);
  let curDoms = [],
    RectInfo = [];
  const ResizeInst = new ResizeObserver((entries) => {
    entries.forEach((entry, index, arr) => {
      if (
        curDoms.length > 0 &&
        curDoms.findIndex((fd) => fd === entry.target) !== -1
      ) {
        let posix = curDoms.findIndex((fd) => fd === entry.target);
        curDoms.splice(posix, 1, entry.target);
        RectInfo.splice(posix, 1, entry.contentRect);
      } else {
        curDoms.push(entry.target);
        RectInfo = RectInfo.concat(entry.contentRect);
      }
      if (index === arr.length - 1) {
        func(RectInfo);
      }
    });
  });
  domArr.forEach((dom) => ResizeInst.observe(dom));
  return () => {
    domArr.forEach((dom) => ResizeInst.unobserve(dom));
  };
};

const onKeyDowns = {};

export const addOnKeyDown = (fuc, tabId) => {
  if (!onKeyDowns[tabId]) {
    onKeyDowns[tabId] = fuc;
  }
  document.onkeydown = (e) => {
    Object.keys(onKeyDowns).forEach((key) => {
      onKeyDowns[key] && onKeyDowns[key](e, key);
    });
  };
};

export const removeOnKeyDown = (tabId) => {
  if (onKeyDowns[tabId]) {
    delete onKeyDowns[tabId];
  }
};

export const removeEventListener = (node, fucName, fuc, suffix = "on") => {
  if (node.attachEvent) {
    node.detachEvent(`${suffix}${fucName}`, fuc);
  } else {
    node.removeEventListener(fucName, fuc, false);
  }
};
export const addEventListener = (node, fucName, fuc, suffix = "on") => {
  if (node.attachEvent) {
    node.attachEvent(`${suffix}${fucName}`, fuc);
  } else {
    node.addEventListener(fucName, fuc, false);
  }
};

export const removeBodyEventListener = (id) => {
  delete bodyFucs[id];
};
export const addBodyEventListener = (id, fuc, type) => {
  bodyFucs[id] = fuc;
  const fucType = `on${type}`;
  if (!document.body[fucType]) {
    document.body[fucType] = (e) => {
      Object.keys(bodyFucs).forEach((f) => {
        bodyFucs[f](e, f);
      });
    };
  }
};

// 发布者
const publisher = {};
// 发布者缓存列表
publisher.list = [];
// 增加订阅者
publisher.listen = function (key, fn) {
  if (!this.list[key]) {
    this.list[key] = [];
  }
  this.list[key].push(fn); // 订阅消息添加到缓存列表
};

// 发布消息
publisher.trigger = function () {
  let key = Array.prototype.shift.call(arguments); // 取出消息类型名称
  let fns = this.list[key]; // 取出该消息key对应的回调函数的集合
  // 如果没有订阅过该消息的话，则返回
  if (!fns || fns.length === 0) {
    return;
  }
  for (let i = 0, fn; (fn = fns[i++]);) {
    fn.apply(this, arguments);
  }
};
// 取消订阅
publisher.remove = function (key, fn) {
  let fns = this.list[key];
  // 如果key对应的消息没有订阅过的话，则返回
  if (!fns) {
    return false;
  }
  if (fn) {
    for (let i = fns.length - 1; i >= 0; i--) {
      let _fn = fns[i];
      if (_fn === fn) {
        fns.splice(i, 1); // 删除订阅者的回调函数
      }
    }
  } else {
  }
};
export default publisher;
