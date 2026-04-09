//生成HSL模型衍生色数组
export const colorHSL = (sColor = "#3078d7") => {
  sColor = sColor.toLowerCase();
  //十六进制颜色值的正则表达式
  var reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
  // 如果是16进制颜色
  if (sColor && reg.test(sColor)) {
    if (sColor.length === 4) {
      var sColorNew = "#";
      for (var i = 1; i < 4; i += 1) {
        sColorNew += sColor.slice(i, i + 1).concat(sColor.slice(i, i + 1));
      }
      sColor = sColorNew;
    }
    //处理六位的颜色值
    var sColorChange = [];
    for (var i = 1; i < 7; i += 2) {
      sColorChange.push(parseInt("0x" + sColor.slice(i, i + 2)));
    }
    let r = (sColorChange[0] /= 255),
      g = (sColorChange[1] /= 255),
      b = (sColorChange[2] /= 255);
    var max = Math.max(r, g, b),
      min = Math.min(r, g, b);
    var h,
      s,
      l = (max + min) / 2;

    if (max == min) {
      h = s = 0; // achromatic
    } else {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        case b:
          h = (r - g) / d + 4;
          break;
      }
      h /= 6;
      h *= 360;
    }

    return HSLLevel(Math.round(h), Math.round(s * 100), Math.round(l * 100));
  }
  return sColor;
};

const HSLLevel = (h, s, l, arr = []) => {
  if (s <= 0) {
    s = 0;
  }
  if (l >= 100) {
    l = 100;
    if (l != 100) {
      arr.push(`hsla(${h},${s}%,${l}%,1)`);
    }
    return arr.reverse();
  }
  arr.push(`hsla(${h},${s}%,${l}%,1)`);
  l += 5;
  s -= 5;
  return HSLLevel(h, s, l, arr);
};

//颜色十六进制格式转为rgb格式
export const colorRgb = (col) => {
  // 16进制颜色值的正则
  let reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
  // 把颜色值变成小写
  let color = col.toLowerCase().trim();
  if (reg.test(color)) {
    // 如果只有三位的值，需变成六位，如：#fff => #ffffff
    if (color.length === 4) {
      let colorNew = "#";
      for (let i = 1; i < 4; i += 1) {
        colorNew += color.slice(i, i + 1).concat(color.slice(i, i + 1));
      }
      color = colorNew;
    }
    // 处理六位的颜色值，转为RGB
    let colorChange = [];
    for (let i = 1; i < 7; i += 2) {
      colorChange.push(parseInt("0x" + color.slice(i, i + 2)));
    }
    return colorChange.join(",");
  } else {
    let reg1 = RegExp(/rgb/);
    if (reg1.test(color)) {
      color = color.replace("rgb(", "").replace(")", "");
    }
    return color;
  }
};

//颜色rgb格式转换为16进制格式
export const colorHex = (rgbStr = 'rgb(48, 120, 215)') => {
  //十六进制颜色值的正则表达式
  const reg = /^#([0-9a-fA-f]{3}|[0-9a-fA-f]{6})$/;
  if (/^(rgb|RGB)/.test(rgbStr)) {
    const aColor = rgbStr.replace(/(?:\(|\)|rgb|RGB)*/g, "").split(",");
    let strHex = "#";
    for (let i = 0; i < aColor.length; i++) {
      let hex = Number(aColor[i]).toString(16);
      if (hex.length === 1) {
        hex = "0" + hex;
      }
      strHex += hex;
    }
    if (strHex.length !== 7) {
      strHex = rgbStr;
    }
    return strHex;
  } else if (reg.test(rgbStr)) {
    const aNum = rgbStr.replace(/#/, "").split("");
    if (aNum.length === 6) {
      return rgbStr;
    } else if (aNum.length === 3) {
      let numHex = "#";
      for (let i = 0; i < aNum.length; i += 1) {
        numHex += aNum[i] + aNum[i];
      }
      return numHex;
    }
  } else {
    return rgbStr;
  }
};

export const changeComColor = () => {
  const prefix = 'ro';
  const rootEl = document.querySelector(':root');
  let themeColor = window.getComputedStyle(rootEl).getPropertyValue('--themeColor').trim() || '#3078d7';
  if (themeColor.indexOf("rgb") !== -1) {
    themeColor = colorHex(themeColor);
  }
  const colorArr = colorHSL(themeColor).reverse()

  // 按钮需要更改样式
  const secondaryButtons = document.querySelectorAll(`.${prefix}-button-secondary`);
  secondaryButtons.forEach(btn => {
    btn.style.color = colorArr[0];
    btn.style.border = `1px solid ${colorArr[0]}`;
    btn.addEventListener('mouseenter', () => {
      document.body.style.color = colorArr[1];
    });
    btn.addEventListener('mouseleave', () => {
      document.body.style.color = colorArr[0];
    });
  });

  const thirdlyButtons = document.querySelectorAll(`.${prefix}-button-thirdly`);
  thirdlyButtons.forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      btn.style.border = `1px solid ${colorArr[1]}`;
      btn.style.color = colorArr[0];
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.border = `1px solid #E8E8E8`;
      btn.style.color = 'rgba(0,0,0,0.65)';
    });
  });
};
