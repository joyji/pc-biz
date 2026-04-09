<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import {Card, Dropdown, Menu, Tag,} from 'ant-design-vue';
import ContentEditableDiv from './ContentEditableDiv';

const tagColor = 'geekblue';

const props = defineProps(["params"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()
_this.endContainer = null;
_this.endOffset = null;
_this.selecting = false;
_this.allItemMap = new Map();
_this.allItemCodeExprList = [];

let {
  value
} = props.params;
if (value === undefined || value == null) {
  value = '';
}
const state = reactive({
  nodeIndex: null,
  showValue: value,
  showValueElementContent: value,
  value,
  valueElementContent: value,
  publicParamList: [],
  paramList: [],
  visible: false,

});
onMounted(() => {
  _this.initData();
})

const getValueElementContentByValue = (value, startIndex = -1, length) => {
  let valueElementContent = value;
  if (startIndex > -1) {
    valueElementContent = <>
      <span>{value.substring(0, startIndex)}</span>
      <span style={{
        color: 'red'
      }}>
                    <b>{value.substring(startIndex, startIndex + length)}</b>
                </span>
      <span>{value.substring(startIndex + length)}</span>
    </>;
  }
  return valueElementContent;
}
const getValueByShowValue = (showValue = '') => {
  let result = showValue;
  for (const itemCodeExpr of _this.allItemCodeExprList) {
    const itemName = _this.allItemMap.get(itemCodeExpr);
    const regExp = new RegExp(itemName, "g");
    result = result.replace(regExp, itemCodeExpr);
  }
  return result;
}
const getShowValueByValue = (value = '') => {
  let result = value;
  for (const [itemCodeExpr, itemName] of _this.allItemMap) {
    while (result.indexOf(itemCodeExpr) > -1) {
      result = result.replace(itemCodeExpr, itemName);
    }
  }
  return result;
}
const getShowValueElementContentByValue = (value = '') => {
  const showValueElementContent = [];
  // 正则匹配 ${XXX}
  const re = new RegExp(/\${[^}]*}/g);
  let xArr;
  let lastIndex = 0;
  while (xArr = re.exec(value)) {
    const itemCodeExpr = xArr[0];
    showValueElementContent.push(<>
      {value.substring(lastIndex, xArr.index)}
    </>);
    showValueElementContent.push(_this.getContentEditableTag({
      itemCodeExpr
    }));
    lastIndex = xArr.index + itemCodeExpr.length;
  }
  showValueElementContent.push(<>
    {value.substring(lastIndex)}
  </>);
  return ReactDOMServer.renderToString(showValueElementContent);
}
const updateValueElementContent = (newValueElementContent = '') => {
  state.valueElementContent = newValueElementContent;
}
const checkValue = () => {
  const string = _this.getValueFetcher();
  // 错误情况，空字符串
  if (string === "") {
    return false;
  }
  // 错误情况，运算符连续
  let index = -1;
  if ((index = string.search(/[\+\-\*\/]{2,}/)) > -1) {
    updateValueElementContent(getValueElementContentByValue(string, index, 2));
    return false;
  }
  // 错误情况，运算符第一位
  if (/[\+\-\*\/]/.test(string.substr(0, 1))) {
    updateValueElementContent(getValueElementContentByValue(string, 0, 1));
    return false;
  }
  // 错误情况，运算符最后一位
  if (/[\+\-\*\/]/.test(string.substr(string.length - 1, 1))) {
    updateValueElementContent(getValueElementContentByValue(string, string.length - 1, 1));
    return false;
  }
  // 空括号
  if ((index = string.search(/\(\)/)) > -1) {
    updateValueElementContent(getValueElementContentByValue(string, index, 2));
    return false;
  }
  // 错误情况，括号不配对
  const stack = [];
  const leftBracketIndexStack = [];
  for (let i = 0, item; i < string.length; i++) {
    item = string.charAt(i);
    if (item === '(') {
      leftBracketIndexStack.push(i);
      stack.push('(');
    } else if (item === ')') {
      if (stack.length > 0) {
        leftBracketIndexStack.pop();
        stack.pop();
      } else {
        index = i;
        updateValueElementContent(getValueElementContentByValue(string, index, 1));
        return false;
      }
    }
  }
  if (stack.length !== 0) {
    index = leftBracketIndexStack.pop();
    updateValueElementContent(getValueElementContentByValue(string, index, 1));
    return false;
  }
  // 错误情况，(后面是运算符
  if ((index = string.search(/\([\+\-\*\/]/)) > -1) {
    updateValueElementContent(getValueElementContentByValue(string, index, 2));
    return false;
  }
  // 错误情况，)前面是运算符
  if ((index = string.search(/[\+\-\*\/]\)/)) > -1) {
    updateValueElementContent(getValueElementContentByValue(string, index, 2));
    return false;
  }
  // 错误情况，(前面不是运算符和(
  if ((index = string.search(/[^\+\-\*\/\(]\(/)) > -1) {
    updateValueElementContent(getValueElementContentByValue(string, index, 2));
    return false;
  }
  // 错误情况，)后面不是运算符和)
  if ((index = string.search(/\)[^\+\-\*\/\)]/)) > -1) {
    updateValueElementContent(getValueElementContentByValue(string, index, 2));
    return false;
  }
  // 错误情况，变量没有来自'待选变量'且不是数字
  const tmpStr = string.replace(/[\(\)\+\-\*\/]{1,}/g, '`');
  const array = tmpStr.split('`');
  for (let i = 0, item; i < array.length; i++) {
    item = array[i];
    if (item !== '' && !_this.allItemMap.has(item) && isNaN(item)) {
      index = string.indexOf(item);
      updateValueElementContent(getValueElementContentByValue(string, index, item.length));
      return false;
    }
  }
  return true;
}
const updateStateByValue = (value) => {
  const valueElementContent = getValueElementContentByValue(value);
  const showValue = getShowValueByValue(value);
  const showValueElementContent = getShowValueElementContentByValue(value);
  state.value = value;
  state.valueElementContent = valueElementContent;
  state.showValue = showValue;
  state.showValueElementContent = showValueElementContent;
}
const handleInput = (e) => {
  const {
    value: showValue,
    html
  } = e.target;
  const value = getValueByShowValue(showValue);
  const valueElementContent = getValueElementContentByValue(value);
  const showValueElementContent = getShowValueElementContentByValue(value);
  let nodeIndex = null;
  if (html !== showValueElementContent) {
    recordLastestSelectionRange();
    nodeIndex = 0;
    const nodeType = _this.endContainer.nodeType;
    if (nodeType === 3) {
      // 文本节点
      let previousSibling = _this.endContainer.previousSibling;
      while (previousSibling) {
        nodeIndex++;
        previousSibling = previousSibling.previousSibling;
      }
      const partShowValue = _this.endContainer.textContent;
      const partValue = getValueByShowValue(partShowValue);
      let lastIndex = 0;
      let num = 0;
      // 正则匹配 ${XXX}
      const re = /\${[^}]*}/g;
      let xArr;
      while ((xArr = re.exec(partValue)) != null) {
        const itemCodeExpr = xArr[0];
        if (lastIndex !== xArr.index) {
          num++;
        }
        lastIndex = xArr.index + itemCodeExpr.length;
        num++;
      }
      // 若最后一位是普通文本则不设置光标
      if (lastIndex === partValue.length) {
        nodeIndex = nodeIndex + num;
      }
    } else {
      nodeIndex = _this.endOffset + 1;
    }
  }
  state.value = value;
  state.valueElementContent = valueElementContent;
  state.showValue = showValue;
  state.showValueElementContent = showValueElementContent;
  state.nodeIndex = nodeIndex;
  state.visible = true;
}
const handleBlur = () => {
  recordLastestSelectionRange();
  // 不在选择中才隐藏
  if (!_this.selecting) {
    state.visible = false;
  }
}
const handleFocus = () => {
  state.visible = true;
}
const recordLastestSelectionRange = () => {
  const range = window.getSelection().getRangeAt(0);
  _this.endContainer = range.endContainer;
  _this.endOffset = range.endOffset;
}
const handleDoubleClick = (e, {itemName, itemCode}) => {
  let nodeIndex = 0;
  let index = 0;
  // 匹配html标签
  const regExp = /<(\w+)[^>]*>(.*?<\/\1>)?/g;
  let xArr;
  const string = state.showValueElementContent;
  let endOffset = 0;
  const nodeType = _this.endContainer?.nodeType;
  if (!_this.endContainer) {
    index = string.length;
  } else {
    if (nodeType === 3) {
      // 文本节点
      let previousSibling = _this.endContainer.previousSibling;
      while (previousSibling) {
        nodeIndex++;
        previousSibling = previousSibling.previousSibling;
      }
      endOffset = _this.endOffset;
    } else {
      // dom节点
      nodeIndex = _this.endOffset;
    }
  }
  // 根据nodeIndex得到要添加标签所在的位置
  for (let i = 0; i < nodeIndex && (xArr = regExp.exec(string)) != null; i++) {
    const htmlLabel = xArr[0];
    if (index !== xArr.index) {
      i++;
    }
    index = xArr.index + htmlLabel.length;
  }
  index += endOffset;
  const contentEditableTag = _this.getContentEditableTag({
    itemName,
    itemCodeExpr: '${' + itemCode + '}'
  });
  const contentEditableHtml = ReactDOMServer.renderToString(contentEditableTag);
  const showValueElementContent = state.showValueElementContent.substring(0, index) + contentEditableHtml + state.showValueElementContent.substring(index);
  if (!_this.endContainer) {
    nodeIndex = null;
  } else {
    if (nodeType === 3) {
      // 文本节点 nodeIndex +2;
      nodeIndex = nodeIndex + 2;
    } else {
      nodeIndex = nodeIndex + 1;
    }
  }
  state.showValueElementContent = showValueElementContent;
  state.nodeIndex = nodeIndex;
}
const onSelect = ({key: showValue}) => {
  const value = getValueByShowValue(showValue);
  updateStateByValue(value);
  _this.endContainer = null;
  _this.endOffset = null;
  _this.selecting = false;
  state.visible = false;
  state.nodeIndex = null;
}
const onSearch = (showValue) => {
  let menuArr = [];
  const tmpStr = showValue.replace(/[\(\)\+\-\*\/]{1,}/g, '`');
  const array = tmpStr.split('`');
  if (array.length > 0 && _this.allItemMap) {
    let tempIndex = -1;
    for (const temp of array) {
      tempIndex = showValue.indexOf(temp, tempIndex);
      if (temp !== '') {
        for (const [itemCodeExpr, itemName] of _this.allItemMap) {
          if (itemName.includes(temp)) {
            if (itemName !== temp) {
              const tempIndexInItemName = itemName.indexOf(temp);
              const optionShowPrefix = showValue.substring(0, tempIndex);
              const optionShowSuffix = showValue.substring(tempIndex + temp.length);
              const optionShowValue = optionShowPrefix + itemName + optionShowSuffix;
              const menuItem = <Menu.Item key={optionShowValue} onMouseenter={() => {
                _this.selecting = true;
              }} onMouseout={() => {
                _this.selecting = false;
              }}>
                {optionShowPrefix + itemName.substring(0, tempIndexInItemName)}
                <span style={{
                  color: 'red'
                }}>{itemName.substring(tempIndexInItemName, tempIndexInItemName + temp.length)}</span>
                {itemName.substring(tempIndexInItemName + temp.length) + optionShowSuffix}
              </Menu.Item>;
              menuArr.push(menuItem);
            } else {
              // 清空数组 开始下一个输入词的匹配
              menuArr = [];
              break;
            }
          }
        }
        tempIndex += temp.length;
        if (menuArr.length > 0) {
          return <Menu onClick={param => {
            onSelect(param);
          }}>
            {menuArr}
          </Menu>;
        }
      }
    }
  }
  return <Menu>
    {menuArr}
  </Menu>;
}
const tagMapFun = (item) => {
  return <Tag color={tagColor} key={item.itemCode} onDoubleClick={e => handleDoubleClick(e, item)}>
    {item.itemName}
  </Tag>;
}

const render = () => {
  const {
    publicParamList,
    paramList,
    valueElementContent,
    showValue,
    showValueElementContent,
    nodeIndex,
    visible
  } = state;
  const menu = onSearch(showValue);
  return <div class='FiscEventValueFetcherInfo'>
    <div>
      <Card title={langData.base.appframe.configuration.publicEventParam} bordered={false} size='small'>
        {publicParamList.map(tagMapFun)}
      </Card>
    </div>
    <div>
      <Card title={langData.base.appframe.configuration.eventParam} bordered={false} size='small'>
        {paramList.map(tagMapFun)}
      </Card>
    </div>
    <div>
      <Card title={langData.base.appframe.configuration.amountValue} bordered={false} size='small'>
        <ContentEditableDiv nodeIndex={nodeIndex} html={showValueElementContent} onBlur={handleBlur}
                            onFocus={handleFocus} onContentChange={handleInput}
                            onRangeChange={recordLastestSelectionRange}
                            ref={contentEditable => _this.contentEditable = contentEditable}/>
        <Dropdown overlay={menu} placement="bottomLeft" visible={visible && menu.props.children.length > 0}>
          <p style={{
            height: 0
          }}></p>
        </Dropdown>
        <label class='card-body show-value'>{valueElementContent}</label>
      </Card>
    </div>
  </div>;
}

</script>
<style lang='less'>
@import './style/FiscalEventValueFetcherInfo.less';

</style>
